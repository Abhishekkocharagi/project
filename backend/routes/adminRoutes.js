// backend/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

// Dashboard stats
router.get('/stats', protect, admin, adminController.getDashboardStats);

// User management
router.get('/users', protect, admin, adminController.getAllUsers);
router.get('/users/:id', protect, admin, adminController.getUserById);
router.put('/users/:id', protect, admin, adminController.updateUser);
router.delete('/users/:id', protect, admin, adminController.deleteUser);
router.put('/users/:id/verify', protect, admin, adminController.verifyUser);
router.put('/users/:id/activate', protect, admin, adminController.toggleUserStatus);

// Content moderation
router.get('/posts/pending', protect, admin, adminController.getPendingPosts);
router.put('/posts/:id/approve', protect, admin, adminController.approvePost);
router.put('/posts/:id/reject', protect, admin, adminController.rejectPost);

// Badge management (if not using separate badgeRoutes)
router.get('/badges', protect, admin, adminController.getAllBadges);
router.post('/badges', protect, admin, adminController.createBadge);
router.put('/badges/:id', protect, admin, adminController.updateBadge);
router.delete('/badges/:id', protect, admin, adminController.deleteBadge);

// Reports management
router.get('/reports', protect, admin, adminController.getReports);
router.put('/reports/:id/resolve', protect, admin, adminController.resolveReport);

module.exports = router;