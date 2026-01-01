// backend/controllers/adminController.js
const User = require('../models/User');
const Badge = require('../models/Badge');
// const Post = require('../models/Post'); // Uncomment when you have this model
// const Report = require('../models/Report'); // Uncomment when you have this model

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalMentors = await User.countDocuments({ role: 'mentor' });
    const totalAcademies = await User.countDocuments({ role: 'academy' });
    const activeUsers = await User.countDocuments({ isActive: true });
    const verifiedUsers = await User.countDocuments({ isVerified: true });

    const stats = {
      users: {
        total: totalUsers,
        students: totalStudents,
        mentors: totalMentors,
        academies: totalAcademies,
        active: activeUsers,
        verified: verifiedUsers
      }
    };

    res.status(200).json({ success: true, stats });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all users with filtering and pagination
exports.getAllUsers = async (req, res) => {
  try {
    const { role, isActive, isVerified, page = 1, limit = 10, search } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      users,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('badges');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, isVerified, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, isVerified, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, message: 'User updated successfully', user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify user
exports.verifyUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, message: 'User verified successfully', user });
  } catch (error) {
    console.error('Verify user error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle user status (activate/deactivate)
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: { id: user._id, isActive: user.isActive }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all badges
exports.getAllBadges = async (req, res) => {
  try {
    const badges = await Badge.find();
    res.status(200).json({ success: true, badges });
  } catch (error) {
    console.error('Get all badges error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create badge
exports.createBadge = async (req, res) => {
  try {
    const badge = await Badge.create(req.body);
    res.status(201).json({ success: true, message: 'Badge created successfully', badge });
  } catch (error) {
    console.error('Create badge error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update badge
exports.updateBadge = async (req, res) => {
  try {
    const badge = await Badge.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!badge) {
      return res.status(404).json({ success: false, message: 'Badge not found' });
    }

    res.status(200).json({ success: true, message: 'Badge updated successfully', badge });
  } catch (error) {
    console.error('Update badge error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete badge
exports.deleteBadge = async (req, res) => {
  try {
    const badge = await Badge.findByIdAndDelete(req.params.id);

    if (!badge) {
      return res.status(404).json({ success: false, message: 'Badge not found' });
    }

    // Remove badge from all users who have it
    await User.updateMany(
      { badges: req.params.id },
      { $pull: { badges: req.params.id } }
    );

    res.status(200).json({ success: true, message: 'Badge deleted successfully' });
  } catch (error) {
    console.error('Delete badge error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Placeholder functions for Post and Report features (implement when models are ready)

exports.getPendingPosts = async (req, res) => {
  res.status(501).json({ 
    success: false, 
    message: 'Post moderation feature not yet implemented. Create Post model first.' 
  });
};

exports.approvePost = async (req, res) => {
  res.status(501).json({ 
    success: false, 
    message: 'Post moderation feature not yet implemented. Create Post model first.' 
  });
};

exports.rejectPost = async (req, res) => {
  res.status(501).json({ 
    success: false, 
    message: 'Post moderation feature not yet implemented. Create Post model first.' 
  });
};

exports.getReports = async (req, res) => {
  res.status(501).json({ 
    success: false, 
    message: 'Report management feature not yet implemented. Create Report model first.' 
  });
};

exports.resolveReport = async (req, res) => {
  res.status(501).json({ 
    success: false, 
    message: 'Report management feature not yet implemented. Create Report model first.' 
  });
};