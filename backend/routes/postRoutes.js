const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, upload.single('postMedia'), postController.createPost);
router.get('/feed', protect, postController.getFeed);
router.get('/user/:userId', protect, postController.getUserPosts);
router.get('/:postId', protect, postController.getPost);
router.put('/:postId', protect, postController.updatePost);
router.delete('/:postId', protect, postController.deletePost);
router.post('/:postId/like', protect, postController.likePost);
router.post('/:postId/comment', protect, postController.addComment);
router.post('/:postId/share', protect, postController.sharePost);
router.post('/:postId/save', protect, postController.savePost);
router.get('/saved/all', protect, postController.getSavedPosts);

module.exports = router;