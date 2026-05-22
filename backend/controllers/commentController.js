const db = require('../config/db');
const { validationResult } = require('express-validator');

// Add a comment to a post
exports.addComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { postId, content } = req.body;
    const userId = req.user.id;
    const [result] = await db.execute(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?,?,?)',
      [postId, userId, content]
    );
    const [rows] = await db.execute('SELECT * FROM comments WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// Delete a comment (owner or admin)
exports.deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    // Verify ownership or admin
    const [rows] = await db.execute('SELECT user_id FROM comments WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Comment not found' });
    const commentOwner = rows[0].user_id;
    if (userId !== commentOwner && userRole !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await db.execute('DELETE FROM comments WHERE id = ?', [id]);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};

// Get comments for a post
exports.getCommentsByPost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const [comments] = await db.execute(
      `SELECT c.id, c.content, c.created_at, u.id AS userId, u.username, u.avatar_url
       FROM comments c JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ? ORDER BY c.created_at DESC`,
      [postId]
    );
    res.json(comments);
  } catch (err) {
    next(err);
  }
};
