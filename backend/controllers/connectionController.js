// backend/controllers/connectionController.js
const Connection = require('../models/connection');
const User = require('../models/User');

// Send connection request
exports.sendRequest = async (req, res) => {
  try {
    const recipientId = req.params.userId;
    const requesterId = req.user._id;

    // Check if trying to connect with self
    if (recipientId === requesterId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send connection request to yourself'
      });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId }
      ]
    });

    if (existingConnection) {
      return res.status(400).json({
        success: false,
        message: 'Connection request already exists'
      });
    }

    // Create connection request
    const connection = await Connection.create({
      requester: requesterId,
      recipient: recipientId,
      message: req.body.message || ''
    });

    const populatedConnection = await Connection.findById(connection._id)
      .populate('requester', 'name profilePhoto role')
      .populate('recipient', 'name profilePhoto role');

    res.status(201).json({
      success: true,
      message: 'Connection request sent',
      connection: populatedConnection
    });
  } catch (error) {
    console.error('Send request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending connection request',
      error: error.message
    });
  }
};

// Accept connection request
exports.acceptRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.requestId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    // Check if user is the recipient
    if (connection.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this request'
      });
    }

    // Check if already accepted
    if (connection.status === 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Connection already accepted'
      });
    }

    // Update connection status
    connection.status = 'accepted';
    await connection.save();

    // Add to each other's following/followers
    await User.findByIdAndUpdate(connection.requester, {
      $addToSet: { following: connection.recipient }
    });

    await User.findByIdAndUpdate(connection.recipient, {
      $addToSet: { followers: connection.requester }
    });

    const populatedConnection = await Connection.findById(connection._id)
      .populate('requester', 'name profilePhoto role')
      .populate('recipient', 'name profilePhoto role');

    res.status(200).json({
      success: true,
      message: 'Connection accepted',
      connection: populatedConnection
    });
  } catch (error) {
    console.error('Accept request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting connection',
      error: error.message
    });
  }
};

// Reject connection request
exports.rejectRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.requestId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    // Check if user is the recipient
    if (connection.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this request'
      });
    }

    connection.status = 'rejected';
    await connection.save();

    res.status(200).json({
      success: true,
      message: 'Connection request rejected'
    });
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting connection',
      error: error.message
    });
  }
};

// Get pending connection requests (received)
exports.getPendingRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      recipient: req.user._id,
      status: 'pending'
    })
      .populate('requester', 'name profilePhoto bio role location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get pending requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching requests',
      error: error.message
    });
  }
};

// Get sent connection requests
exports.getSentRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      requester: req.user._id,
      status: 'pending'
    })
      .populate('recipient', 'name profilePhoto bio role location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get sent requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sent requests',
      error: error.message
    });
  }
};

// Get all accepted connections
exports.getMyConnections = async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [
        { requester: req.user._id, status: 'accepted' },
        { recipient: req.user._id, status: 'accepted' }
      ]
    })
      .populate('requester', 'name profilePhoto bio role location examGoals')
      .populate('recipient', 'name profilePhoto bio role location examGoals')
      .sort({ updatedAt: -1 });

    // Format connections to return the other user
    const formattedConnections = connections.map(conn => {
      const otherUser = conn.requester._id.toString() === req.user._id.toString()
        ? conn.recipient
        : conn.requester;

      return {
        _id: conn._id,
        user: otherUser,
        connectedAt: conn.updatedAt
      };
    });

    res.status(200).json({
      success: true,
      count: formattedConnections.length,
      connections: formattedConnections
    });
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching connections',
      error: error.message
    });
  }
};

// Remove connection
exports.removeConnection = async (req, res) => {
  try {
    const otherUserId = req.params.userId;

    const connection = await Connection.findOneAndDelete({
      $or: [
        { requester: req.user._id, recipient: otherUserId },
        { requester: otherUserId, recipient: req.user._id }
      ],
      status: 'accepted'
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection not found'
      });
    }

    // Remove from following/followers
    await User.findByIdAndUpdate(connection.requester, {
      $pull: { following: connection.recipient }
    });

    await User.findByIdAndUpdate(connection.recipient, {
      $pull: { followers: connection.requester }
    });

    res.status(200).json({
      success: true,
      message: 'Connection removed'
    });
  } catch (error) {
    console.error('Remove connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing connection',
      error: error.message
    });
  }
};

// Get connection status with a user
exports.getConnectionStatus = async (req, res) => {
  try {
    const otherUserId = req.params.userId;

    const connection = await Connection.findOne({
      $or: [
        { requester: req.user._id, recipient: otherUserId },
        { requester: otherUserId, recipient: req.user._id }
      ]
    });

    if (!connection) {
      return res.status(200).json({
        success: true,
        status: 'none',
        connection: null
      });
    }

    // Determine who initiated the request
    const isSender = connection.requester.toString() === req.user._id.toString();

    res.status(200).json({
      success: true,
      status: connection.status,
      isSender,
      connection
    });
  } catch (error) {
    console.error('Get connection status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking connection status',
      error: error.message
    });
  }
};