const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const { protect } = require('../middleware/auth');

router.post('/', protect, groupController.createGroup);
router.get('/', protect, groupController.getAllGroups);
router.get('/:groupId', protect, groupController.getGroup);
router.post('/:groupId/join', protect, groupController.joinGroup);
router.post('/:groupId/leave', protect, groupController.leaveGroup);
router.get('/:groupId/members', protect, groupController.getMembers);

module.exports = router;