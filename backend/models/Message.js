import mongoose from 'mongoose';

/**
 * Message Schema
 * Stores individual chat messages in rooms
 */
const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
    index: true
  },
  text: {
    type: String,
    required: [true, 'Message text is required'],
    maxlength: [5000, 'Message cannot exceed 5000 characters'],
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index for efficient room message queries
messageSchema.index({ room: 1, timestamp: -1 });

// Index for user message queries
messageSchema.index({ sender: 1, timestamp: -1 });

/**
 * Static method to get messages for a room with pagination
 * @param {string} roomId - Room ID
 * @param {number} limit - Number of messages to retrieve
 * @param {Date} before - Get messages before this timestamp
 * @returns {Promise<Array>} - Array of messages
 */
/**
 * Static method to get messages for a room with pagination
 * Optimized for 512MB free tier: reduced default limit, lean queries, selective fields
 * @param {string} roomId - Room ID
 * @param {number} limit - Number of messages to retrieve (default: 30 for free tier optimization)
 * @param {Date} before - Get messages before this timestamp
 * @returns {Promise<Array>} - Array of messages
 */
messageSchema.statics.getRoomMessages = async function(roomId, limit = 30, before = null) {
  const query = { room: roomId };
  
  if (before) {
    query.timestamp = { $lt: before };
  }

  // Use lean() for better performance, select only needed fields
  return await this.find(query)
    .populate('sender', 'username') // Only get username, not full user object
    .select('sender text timestamp') // Only select needed fields
    .sort({ timestamp: -1 })
    .limit(Math.min(limit, 50)) // Cap at 50 to prevent large queries
    .lean(); // Lean queries use less memory
};

const Message = mongoose.model('Message', messageSchema);

export default Message;


