const Badge = require('../models/Badge');
const User = require('../models/User');

exports.getAllBadges = async (req, res) => {
  try {
    const badges = await Badge.find();
    res.status(200).json({ success: true, badges });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createBadge = async (req, res) => {
  try {
    const badge = await Badge.create(req.body);
    res.status(201).json({ success: true, badge });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.assignBadge = async (req, res) => {
  try {
    const { userId, badgeId } = req.body;

    await User.findByIdAndUpdate(userId, {
      $addToSet: { badges: badgeId }
    });

    res.status(200).json({ success: true, message: 'Badge assigned' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
