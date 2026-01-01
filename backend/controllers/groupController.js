const Group = require('../models/Group');

exports.createGroup = async (req, res) => {
  try {
    const { name, description, groupType, examType, location } = req.body;

    const group = await Group.create({
      name,
      description,
      groupType,
      examType,
      location,
      admin: req.user._id,
      members: [{ user: req.user._id, role: 'moderator' }]
    });

    res.status(201).json({ success: true, group });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllGroups = async (req, res) => {
  try {
    const { type, exam } = req.query;
    let query = { isActive: true };
    if (type) query.groupType = type;
    if (exam) query.examType = exam;

    const groups = await Group.find(query)
      .populate('admin', 'name profilePhoto')
      .populate('examType', 'name shortCode');

    res.status(200).json({ success: true, groups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('admin', 'name profilePhoto')
      .populate('members.user', 'name profilePhoto')
      .populate('examType', 'name shortCode');

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    res.status(200).json({ success: true, group });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.joinGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    const isMember = group.members.some(m => m.user.toString() === req.user._id.toString());
    if (isMember) {
      return res.status(400).json({ success: false, message: 'Already a member' });
    }

    group.members.push({ user: req.user._id });
    await group.save();

    res.status(200).json({ success: true, message: 'Joined successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    group.members = group.members.filter(m => m.user.toString() !== req.user._id.toString());
    await group.save();

    res.status(200).json({ success: true, message: 'Left successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMembers = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members.user', 'name profilePhoto role');

    res.status(200).json({ success: true, members: group.members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};