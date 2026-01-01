const express = require('express');
const router = express.Router();
const opportunityController = require('../controllers/opportunityController');
const { protect, admin } = require('../middleware/auth');

router.get('/', protect, opportunityController.getAllOpportunities);
router.get('/:id', protect, opportunityController.getOpportunityById);
router.post('/', protect, admin, opportunityController.createOpportunity);
router.put('/:id', protect, admin, opportunityController.updateOpportunity);
router.delete('/:id', protect, admin, opportunityController.deleteOpportunity);
  
module.exports = router;