const Opportunity = require('../models/Opportunity');

// Get all opportunities
exports.getAllOpportunities = async (req, res, next) => {
  try {
    const { type, exam } = req.query;
    let query = { isActive: true };
    
    if (type) query.type = type;
    if (exam) query.exam = exam;

    const opportunities = await Opportunity.find(query)
      .sort({ isPinned: -1, createdAt: -1 })
      .populate('exam', 'name shortCode')
      .populate('postedBy', 'name');

    res.status(200).json({ 
      success: true, 
      count: opportunities.length,
      opportunities 
    });
  } catch (error) {
    console.error('Get opportunities error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get single opportunity by ID
exports.getOpportunityById = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('exam', 'name shortCode')
      .populate('postedBy', 'name email');

    if (!opportunity) {
      return res.status(404).json({ 
        success: false,
        message: 'Opportunity not found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      opportunity 
    });
  } catch (error) {
    console.error('Get opportunity error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Create opportunity (Admin only)
exports.createOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.create({
      ...req.body,
      postedBy: req.user._id || req.user.id,
      createdBy: req.user._id || req.user.id
    });

    await opportunity.populate('exam', 'name shortCode');

    res.status(201).json({ 
      success: true, 
      message: 'Opportunity created successfully',
      opportunity 
    });
  } catch (error) {
    console.error('Create opportunity error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Update opportunity (Admin only)
exports.updateOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('exam', 'name shortCode');

    if (!opportunity) {
      return res.status(404).json({ 
        success: false,
        message: 'Opportunity not found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: 'Opportunity updated successfully',
      opportunity 
    });
  } catch (error) {
    console.error('Update opportunity error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Delete opportunity (Admin only) - Soft delete
exports.deleteOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id, 
      { isActive: false },
      { new: true }
    );

    if (!opportunity) {
      return res.status(404).json({ 
        success: false,
        message: 'Opportunity not found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: 'Opportunity deleted successfully' 
    });
  } catch (error) {
    console.error('Delete opportunity error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};