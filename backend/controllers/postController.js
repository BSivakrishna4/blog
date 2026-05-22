const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// Helper to format post with author and category
const formatPost = async (post) => {
  const [authorRows] = await pool.query('SELECT id, name, avatar FROM users WHERE id = ?', [post.author_id]);
  const author = authorRows[0];
  const [categoryRows] = await pool.query('SELECT id, name, slug FROM categories WHERE id = ?', [post.category_id]);
  const category = categoryRows[0];
  return {
    ...post,
    author,
    category,
    thumbnailUrl: post.thumbnail ? `/uploads/${path.basename(post.thumbnail)}` : null
  };
};

// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Private
exports.createPost = async (req, res, next) => {
  const { title, content, categoryId } = req.body;
  const thumbnail = req.file ? req.file.path : null;

  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO posts (title, content, thumbnail, category_id, author_id, likes_count) VALUES (?, ?, ?, ?, ?, 0)',
      [title, content, thumbnail, categoryId || null, req.user.id]
    );
    const newPost = await getPostById(result.insertId);
    res.status(201).json({ success: true, post: newPost });
  } catch (err) {
    next(err);
  }
};

// Helper to fetch a post by ID with related data
const getPostById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
  if (rows.length === 0) return null;
  const post = rows[0];
  return await formatPost(post);
};

// @desc    Get all posts with pagination, filtering and search
// @route   GET /api/posts
// @access  Public
exports.getAllPosts = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || '';
  const categoryId = req.query.categoryId;

  let baseQuery = 'SELECT * FROM posts';
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(title LIKE ? OR content LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (categoryId) {
    conditions.push('category_id = ?');
    params.push(categoryId);
  }

  if (conditions.length) {
    baseQuery += ' WHERE ' + conditions.join(' AND ');
  }

  baseQuery += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  try {
    const [rows] = await pool.query(baseQuery, params);
    const posts = await Promise.all(rows.map(formatPost));
    // Get total count for pagination metadata
    const countQuery = 'SELECT COUNT(*) as total FROM posts' + (conditions.length ? ' WHERE ' + conditions.join(' AND ') : '');
    const [countRows] = await pool.query(countQuery, params.slice(0, -2)); // exclude limit & offset params
    const total = countRows[0].total;
    res.json({ success: true, posts, pagination: { page, limit, total } });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single post by ID with comments and like data
// @route   GET /api/posts/:id
// @access  Public
exports.getPost = async (req, res, next) => {
  const postId = req.params.id;
  try {
    const post = await getPostById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    // Fetch comments
    const [commentRows] = await pool.query('SELECT c.*, u.name, u.avatar FROM comments c JOIN users u ON c.author_id = u.id WHERE c.post_id = ? ORDER BY c.created_at DESC', [postId]);
    const comments = commentRows.map((c) => ({
      id: c.id,
      content: c.content,
      author: { id: c.author_id, name: c.name, avatar: c.avatar },
      createdAt: c.created_at
    }));
    // Check if current user liked post
    let liked = false;
    if (req.user) {
      const [likeRows] = await pool.query('SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?', [postId, req.user.id]);
      liked = likeRows.length > 0;
    }
    res.json({ success: true, post, comments, liked });
  } catch (err) {
    next(err);
  }
};

// @desc    Update an existing post
// @route   PUT /api/posts/:id
// @access  Private (owner or admin)
exports.updatePost = async (req, res, next) => {
  const postId = req.params.id;
  const { title, content, categoryId } = req.body;
  const thumbnail = req.file ? req.file.path : null;

  try {
    // Verify ownership or admin
    const [ownerRows] = await pool.query('SELECT author_id FROM posts WHERE id = ?', [postId]);
    if (ownerRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    const postOwnerId = ownerRows[0].author_id;
    if (req.user.id !== postOwnerId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this post' });
    }

    // Update fields
    const fields = [];
    const values = [];
    if (title) { fields.push('title = ?'); values.push(title); }
    if (content) { fields.push('content = ?'); values.push(content); }
    if (categoryId !== undefined) { fields.push('category_id = ?'); values.push(categoryId); }
    if (thumbnail) { fields.push('thumbnail = ?'); values.push(thumbnail); }
    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }
    values.push(postId);
    const sql = `UPDATE posts SET ${fields.join(', ')} WHERE id = ?`;
    await pool.query(sql, values);
    const updatedPost = await getPostById(postId);
    res.json({ success: true, post: updatedPost });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (owner or admin)
exports.deletePost = async (req, res, next) => {
  const postId = req.params.id;
  try {
    const [ownerRows] = await pool.query('SELECT author_id, thumbnail FROM posts WHERE id = ?', [postId]);
    if (ownerRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    const post = ownerRows[0];
    if (req.user.id !== post.author_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }
    // Delete thumbnail file if exists
    if (post.thumbnail && fs.existsSync(post.thumbnail)) {
      fs.unlinkSync(post.thumbnail);
    }
    await pool.query('DELETE FROM posts WHERE id = ?', [postId]);
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle like on a post
// @route   POST /api/posts/:id/like
// @access  Private
exports.toggleLike = async (req, res, next) => {
  const postId = req.params.id;
  const userId = req.user.id;
  try {
    // Check if like already exists
    const [rows] = await pool.query('SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?', [postId, userId]);
    if (rows.length > 0) {
      // Unlike (remove)
      await pool.query('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?', [postId, userId]);
      await pool.query('UPDATE posts SET likes_count = likes_count - 1 WHERE id = ?', [postId]);
      return res.json({ success: true, liked: false });
    } else {
      // Like
      await pool.query('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)', [postId, userId]);
      await pool.query('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?', [postId]);
      return res.json({ success: true, liked: true });
    }
  } catch (err) {
    next(err);
  }
};
