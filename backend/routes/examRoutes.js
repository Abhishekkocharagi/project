// backend/routes/examRoutes.js
const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const Exam = require('../models/Exam');

// Get all exams (public)
router.get('/', async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true }).sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: exams.length,
      exams
    });
  } catch (error) {
    console.error('Get all exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching exams',
      error: error.message
    });
  }
});

// Search exams - MUST BE BEFORE /:examId
router.get('/search/query', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const exams = await Exam.find({
      isActive: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { shortCode: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ]
    }).limit(20);

    res.status(200).json({
      success: true,
      count: exams.length,
      exams
    });
  } catch (error) {
    console.error('Search exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching exams',
      error: error.message
    });
  }
});

// Get exams by category - MUST BE BEFORE /:examId
router.get('/category/:category', async (req, res) => {
  try {
    const exams = await Exam.find({
      category: req.params.category,
      isActive: true
    }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: exams.length,
      exams
    });
  } catch (error) {
    console.error('Get exams by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching exams',
      error: error.message
    });
  }
});

// Get single exam by ID - MUST BE AFTER specific routes
router.get('/:examId', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.examId);
    
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }
    
    res.status(200).json({
      success: true,
      exam
    });
  } catch (error) {
    console.error('Get exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching exam',
      error: error.message
    });
  }
});

// Create new exam (Admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const {
      name,
      shortCode,
      description,
      category,
      conductingBody,
      eligibility,
      subjects,
      pattern
    } = req.body;

    // Validate required fields
    if (!name || !shortCode || !category || !conductingBody) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, shortCode, category, and conducting body'
      });
    }

    // Check if exam with shortCode already exists
    const existingExam = await Exam.findOne({ shortCode });
    if (existingExam) {
      return res.status(400).json({
        success: false,
        message: 'Exam with this code already exists'
      });
    }

    const exam = await Exam.create({
      name,
      shortCode,
      description,
      category,
      conductingBody,
      eligibility,
      subjects,
      pattern
    });

    res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      exam
    });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating exam',
      error: error.message
    });
  }
});

// Update exam (Admin only)
router.put('/:examId', protect, admin, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(
      req.params.examId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Exam updated successfully',
      exam
    });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating exam',
      error: error.message
    });
  }
});

// Delete exam (soft delete - Admin only)
router.delete('/:examId', protect, admin, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(
      req.params.examId,
      { isActive: false },
      { new: true }
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Exam deleted successfully'
    });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting exam',
      error: error.message
    });
  }
});

module.exports = router;