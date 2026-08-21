const express = require('express');
const router = express.Router();
const { createPost, getAllPosts, getPost, updatePost, deletePost, toggleLike } = require('../controllers/postController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// optional auth for getPost (to check liked status)
const optionalAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer')) {
    return require('../middlewares/authMiddleware').protect(req, res, next);
  }
  next();
};

router.get('/', getAllPosts);
router.post('/', protect, upload.single('thumbnail'), createPost);
router.get('/:id', optionalAuth, getPost);
router.put('/:id', protect, upload.single('thumbnail'), updatePost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, toggleLike);

module.exports = router;
