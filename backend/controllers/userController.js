const User = require('../models/User');
const Post = require('../models/Post');

// Get user profile by ID
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password')
      .populate('examGoals')
      .populate('badges')
      .populate('attemptHistory.exam');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's posts count
    const postsCount = await Post.countDocuments({ author: user._id });

    res.status(200).json({
      success: true,
      user,
      stats: {
        posts: postsCount,
        followers: user.followers.length,
        following: user.following.length
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const allowedUpdates = [
      'name', 'bio', 'phone', 'location', 'examGoals', 
      'strengths', 'weaknesses', 'achievements', 'specialization',
      'experience', 'academyName', 'establishedYear', 'website'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// Upload profile photo
exports.uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const photoUrl = `/uploads/profiles/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePhoto: photoUrl },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Profile photo updated',
      photoUrl,
      user
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading photo',
      error: error.message
    });
  }
};

// Upload cover photo
exports.uploadCoverPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const photoUrl = `/uploads/profiles/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { coverPhoto: photoUrl },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Cover photo updated',
      photoUrl,
      user
    });
  } catch (error) {
    console.error('Upload cover error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading cover',
      error: error.message
    });
  }
};

// Search users
exports.searchUsers = async (req, res) => {
  try {
    const { query, role, examGoal } = req.query;

    let searchQuery = { isActive: true, isBlocked: false };

    if (query) {
      searchQuery.$or = [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } }
      ];
    }

    if (role) {
      searchQuery.role = role;
    }

    if (examGoal) {
      searchQuery.examGoals = examGoal;
    }

    const users = await User.find(searchQuery)
      .select('name email profilePhoto bio role examGoals location isVerified')
      .populate('examGoals', 'name shortCode')
      .limit(20);

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching users',
      error: error.message
    });
  }
};

// Get suggested connections based on exam goals
exports.getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);

    // Find users with similar exam goals
    const suggestions = await User.find({
      _id: { $ne: req.user._id }, // Exclude current user
      isActive: true,
      isBlocked: false,
      examGoals: { $in: currentUser.examGoals },
      _id: { $nin: currentUser.following } // Not already following
    })
    .select('name email profilePhoto bio role examGoals location isVerified')
    .populate('examGoals', 'name shortCode')
    .limit(10);

    res.status(200).json({
      success: true,
      count: suggestions.length,
      suggestions
    });
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching suggestions',
      error: error.message
    });
  }
};

// Follow user
exports.followUser = async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.userId);

    if (!userToFollow) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself'
      });
    }

    // Add to following list
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { following: req.params.userId }
    });

    // Add to followers list
    await User.findByIdAndUpdate(req.params.userId, {
      $addToSet: { followers: req.user._id }
    });

    res.status(200).json({
      success: true,
      message: 'User followed successfully'
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error following user',
      error: error.message
    });
  }
};

// Unfollow user
exports.unfollowUser = async (req, res) => {
  try {
    // Remove from following list
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { following: req.params.userId }
    });

    // Remove from followers list
    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { followers: req.user._id }
    });

    res.status(200).json({
      success: true,
      message: 'User unfollowed successfully'
    });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unfollowing user',
      error: error.message
    });
  }
};

// Get followers
exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('followers', 'name email profilePhoto bio role isVerified');

    res.status(200).json({
      success: true,
      count: user.followers.length,
      followers: user.followers
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching followers',
      error: error.message
    });
  }
};

// Get following
exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('following', 'name email profilePhoto bio role isVerified');

    res.status(200).json({
      success: true,
      count: user.following.length,
      following: user.following
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching following',
      error: error.message
    });
  }
};