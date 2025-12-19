import express from 'express';
import { body, validationResult } from 'express-validator';
import Room from '../models/Room.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/rooms
 * Get all rooms (optionally filter by user membership)
 */
router.get('/', async (req, res) => {
  try {
    const { myRooms } = req.query;

    let query = {};

    // If myRooms=true, only return rooms where user is a member
    if (myRooms === 'true') {
      query.members = req.user._id;
    }

    const rooms = await Room.find(query)
      .populate('createdBy', 'username')
      .populate('members', 'username')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: { rooms }
    });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/rooms/:roomId
 * Get a specific room by ID
 */
router.get('/:roomId', async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId)
      .populate('createdBy', 'username')
      .populate('members', 'username')
      .lean();

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: { room }
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/rooms
 * Create a new room
 */
router.post('/',
  [
    body('name')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Room name must be between 3 and 50 characters')
      .matches(/^[a-zA-Z0-9_\s-]+$/)
      .withMessage('Room name can only contain letters, numbers, spaces, underscores, and hyphens'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Description cannot exceed 200 characters'),
    body('expirationMinutes')
      .optional()
      .isInt({ min: 5, max: 60 })
      .withMessage('Expiration must be between 5 and 60 minutes'),
    body('isSecret')
      .optional()
      .isBoolean()
      .withMessage('isSecret must be a boolean'),
    body('secretCode')
      .optional()
      .trim()
      .isLength({ min: 3, max: 20 })
      .withMessage('Secret code must be between 3 and 20 characters')
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { name, description, expirationMinutes, isSecret, secretCode } = req.body;

      // Check if room with same name already exists
      const existingRoom = await Room.findOne({ name });

      if (existingRoom) {
        return res.status(400).json({
          success: false,
          message: 'Room with this name already exists'
        });
      }

      // Create new room
      const room = new Room({
        name,
        description: description || '',
        createdBy: req.user._id,
        members: [req.user._id], // Creator is automatically a member
        isSecret: isSecret || false,
        secretCode: isSecret ? secretCode : null
      });

      // Set expiration if provided
      if (expirationMinutes) {
        room.setExpiration(expirationMinutes);
      }

      await room.save();

      // Populate fields for response
      await room.populate('createdBy', 'username');
      await room.populate('members', 'username');

      res.status(201).json({
        success: true,
        message: 'Room created successfully',
        data: { room }
      });
    } catch (error) {
      console.error('Create room error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

/**
 * POST /api/rooms/:roomId/join
 * Join a room
 */
router.post('/:roomId/join', async (req, res) => {
  try {
    const { secretCode } = req.body;
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if room is expired
    if (room.checkExpiration() || room.isExpired) {
      return res.status(410).json({
        success: false,
        message: 'This room has expired'
      });
    }

    // Check secret code if room is secret
    if (room.isSecret) {
      if (!secretCode || secretCode !== room.secretCode) {
        return res.status(403).json({
          success: false,
          message: 'Invalid secret code'
        });
      }
    }

    // Check if user is already a member
    if (room.isMember(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this room'
      });
    }

    // Add user to room
    await room.addMember(req.user._id);

    await room.populate('createdBy', 'username');
    await room.populate('members', 'username');

    res.json({
      success: true,
      message: 'Joined room successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Join room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/rooms/:roomId/leave
 * Leave a room
 */
router.post('/:roomId/leave', async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if user is a member
    if (!room.isMember(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this room'
      });
    }

    // Cannot leave if you're the only member (or handle room deletion)
    // For now, we allow leaving even if creator
    await room.removeMember(req.user._id);

    await room.populate('createdBy', 'username');
    await room.populate('members', 'username');

    res.json({
      success: true,
      message: 'Left room successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Leave room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;


