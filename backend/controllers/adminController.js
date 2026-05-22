const pool = require('../config/db');

// Get platform statistics for admin dashboard
exports.getStats = async (req, res, next) => {
  try {
    const [[usersCount]] = await pool.query('SELECT COUNT(*) AS total FROM users');
    const [[postsCount]] = await pool.query('SELECT COUNT(*) AS total FROM posts');
    const [[commentsCount]] = await pool.query('SELECT COUNT(*) AS total FROM comments');
    const [[likesCount]] = await pool.query('SELECT SUM(likes_count) AS total FROM posts');
    const [[categoriesCount]] = await pool.query('SELECT COUNT(*) AS total FROM categories');
    res.json({
      success: true,
      stats: {
        users: usersCount.total,
        posts: postsCount.total,
        comments: commentsCount.total,
        likes: likesCount.total || 0,
        categories: categoriesCount.total
      }
    });
  } catch (err) {
    next(err);
  }
};

// Delete any post (admin only)
exports.deleteAnyPost = async (req, res, next) => {
  const postId = req.params.id;
  try {
    // Get thumbnail to delete file if exists
    const [[post]] = await pool.query('SELECT thumbnail FROM posts WHERE id = ?', [postId]);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    if (post.thumbnail && require('fs').existsSync(post.thumbnail)) {
      require('fs').unlinkSync(post.thumbnail);
    }
    await pool.query('DELETE FROM posts WHERE id = ?', [postId]);
    res.json({ success: true, message: 'Post deleted by admin' });
  } catch (err) {
    next(err);
  }
};

// Delete any comment (admin only)
exports.deleteAnyComment = async (req, res, next) => {
  const commentId = req.params.id;
  try {
    const [[comment]] = await pool.query('SELECT * FROM comments WHERE id = ?', [commentId]);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    await pool.query('DELETE FROM comments WHERE id = ?', [commentId]);
    res.json({ success: true, message: 'Comment deleted by admin' });
  } catch (err) {
    next(err);
  }
};
