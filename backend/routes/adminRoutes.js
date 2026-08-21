const express = require('express');
const router = express.Router();
const { getStats, deleteAnyPost, deleteAnyComment } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.delete('/posts/:id', deleteAnyPost);
router.delete('/comments/:id', deleteAnyComment);

module.exports = router;
