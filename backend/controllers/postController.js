const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// Create new post
exports.createPost = async (req, res) => {
  try {
    const { content, examTags, postType } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Post content is required'
      });
    }

    const postData = {
      author: req.user._id,
      content,
      postType: postType || 'regular'
    };

    // Handle file upload
    if (req.file) {
      const fileExt = req.file.mimetype.split('/')[1];
      postData.mediaType = fileExt === 'pdf' ? 'pdf' : 'image';
      postData.mediaUrl = `/uploads/posts/${req.file.filename}`;
    }

    // Handle exam tags
    if (examTags) {
      postData.examTags = Array.isArray(examTags) ? examTags : [examTags];
    }

    const post = await Post.create(postData);

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name profilePhoto role isVerified')
      .populate('examTags', 'name shortCode');

    // Update user streak
    await updateUserStreak(req.user._id);

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: populatedPost
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating post',
      error: error.message
    });
  }
};

// Get personalized feed
exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user._id);

    // Get posts from followed users, same exam goal users, and own posts
    const posts = await Post.find({
      $or: [
        { author: { $in: currentUser.following } },
        { author: req.user._id },
        { examTags: { $in: currentUser.examGoals } },
        { isSponsored: true }
      ],
      isActive: true
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'name profilePhoto role isVerified')
    .populate('examTags', 'name shortCode')
    .populate({
      path: 'comments',
      populate: { path: 'author', select: 'name profilePhoto' },
      options: { limit: 3, sort: { createdAt: -1 } }
    });

    const total = await Post.countDocuments({
      $or: [
        { author: { $in: currentUser.following } },
        { author: req.user._id },
        { examTags: { $in: currentUser.examGoals } }
      ],
      isActive: true
    });

    res.status(200).json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching feed',
      error: error.message
    });
  }
};

// Get user posts
exports.getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.params.userId,
      isActive: true
    })
    .sort({ createdAt: -1 })
    .populate('author', 'name profilePhoto role isVerified')
    .populate('examTags', 'name shortCode');

    res.status(200).json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching posts',
      error: error.message
    });
  }
};

// Get single post
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate('author', 'name profilePhoto role isVerified')
      .populate('examTags', 'name shortCode')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'name profilePhoto' }
      });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    res.status(200).json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching post',
      error: error.message
    });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user is author
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }

    const { content, examTags } = req.body;

    if (content) post.content = content;
    if (examTags) post.examTags = examTags;

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'name profilePhoto role isVerified')
      .populate('examTags', 'name shortCode');

    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      post: updatedPost
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating post',
      error: error.message
    });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user is author or admin
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    post.isActive = false;
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting post',
      error: error.message
    });
  }
};

// Like/unlike post
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const likeIndex = post.likes.indexOf(req.user._id);

    if (likeIndex > -1) {
      // Unlike
      post.likes.splice(likeIndex, 1);
    } else {
      // Like
      post.likes.push(req.user._id);
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: likeIndex > -1 ? 'Post unliked' : 'Post liked',
      likesCount: post.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error liking post',
      error: error.message
    });
  }
};

// Add comment
exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Comment content is required'
      });
    }

    const comment = await Comment.create({
      post: req.params.postId,
      author: req.user._id,
      content
    });

    await Post.findByIdAndUpdate(req.params.postId, {
      $push: { comments: comment._id }
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'name profilePhoto');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: populatedComment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding comment',
      error: error.message
    });
  }
};

// Share post
exports.sharePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    post.shares.push({ user: req.user._id });
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post shared successfully',
      sharesCount: post.shares.length
    });
  } catch (error) {
    console.error('Share post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sharing post',
      error: error.message
    });
  }
};

// Save/unsave post
exports.savePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const saveIndex = post.savedBy.indexOf(req.user._id);

    if (saveIndex > -1) {
      // Unsave
      post.savedBy.splice(saveIndex, 1);
    } else {
      // Save
      post.savedBy.push(req.user._id);
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: saveIndex > -1 ? 'Post unsaved' : 'Post saved',
      isSaved: saveIndex === -1
    });
  } catch (error) {
    console.error('Save post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving post',
      error: error.message
    });
  }
};

// Get saved posts
exports.getSavedPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      savedBy: req.user._id,
      isActive: true
    })
    .sort({ createdAt: -1 })
    .populate('author', 'name profilePhoto role isVerified')
    .populate('examTags', 'name shortCode');

    res.status(200).json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    console.error('Get saved posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching saved posts',
      error: error.message
    });
  }
};

// Helper function to update user streak
async function updateUserStreak(userId) {
  try {
    const user = await User.findById(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (user.streak.lastActivity) {
      const lastActivity = new Date(user.streak.lastActivity);
      lastActivity.setHours(0, 0, 0, 0);

      const daysDiff = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));

      if (daysDiff === 0) {
        // Same day, no change
        return;
      } else if (daysDiff === 1) {
        // Consecutive day
        user.streak.current += 1;
      } else {
        // Streak broken
        user.streak.current = 1;
      }
    } else {
      user.streak.current = 1;
    }

    // Update longest streak
    if (user.streak.current > user.streak.longest) {
      user.streak.longest = user.streak.current;
    }

    user.streak.lastActivity = new Date();
    await user.save();
  } catch (error) {
    console.error('Update streak error:', error);
  }
}