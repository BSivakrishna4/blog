const express = require('express');
const router = express.Router();
const { addComment, deleteComment, getCommentsByPost } = require('../controllers/commentController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/:postId', getCommentsByPost);
router.post('/', protect, addComment);
router.delete('/:id', protect, deleteComment);

module.exports = router;
