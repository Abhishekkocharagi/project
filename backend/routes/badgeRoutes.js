const express = require('express');
const router = express.Router();
const badgeController = require('../controllers/badgeController');
const { protect, admin } = require('../middleware/auth');

router.get('/', badgeController.getAllBadges);
router.post('/', protect, admin, badgeController.createBadge);
router.post('/assign', protect, admin, badgeController.assignBadge);

module.exports = router;