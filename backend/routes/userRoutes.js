const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/profile/:userId', protect, userController.getUserProfile);
router.put('/profile', protect, userController.updateProfile);
router.post('/profile-photo', protect, upload.single('profilePhoto'), userController.uploadProfilePhoto);
router.post('/cover-photo', protect, upload.single('coverPhoto'), userController.uploadCoverPhoto);
router.get('/search', protect, userController.searchUsers);
router.get('/suggestions', protect, userController.getSuggestions);
router.post('/follow/:userId', protect, userController.followUser);
router.post('/unfollow/:userId', protect, userController.unfollowUser);
router.get('/followers/:userId', protect, userController.getFollowers);
router.get('/following/:userId', protect, userController.getFollowing);

module.exports = router;