import mongoose from 'mongoose';

/**
 * Room Schema
 * Represents a chat room where users can join and send messages
 */
const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Room name is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Room name must be at least 3 characters'],
    maxlength: [50, 'Room name cannot exceed 50 characters'],
    match: [/^[a-zA-Z0-9_\s-]+$/, 'Room name can only contain letters, numbers, spaces, underscores, and hyphens']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters'],
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: null,
    index: { expireAfterSeconds: 0 } // TTL index for automatic deletion
  },
  expirationMinutes: {
    type: Number,
    min: 5,
    max: 60,
    default: null
  },
  isSecret: {
    type: Boolean,
    default: false
  },
  secretCode: {
    type: String,
    default: null
  },
  isExpired: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

/**
 * Add member to room if not already a member
 */
roomSchema.methods.addMember = async function(userId) {
  if (!this.members.includes(userId)) {
    this.members.push(userId);
    await this.save();
  }
  return this;
};

/**
 * Remove member from room
 */
roomSchema.methods.removeMember = async function(userId) {
  this.members = this.members.filter(
    memberId => memberId.toString() !== userId.toString()
  );
  await this.save();
  return this;
};

/**
 * Check if user is a member of the room
 */
roomSchema.methods.isMember = function(userId) {
  return this.members.some(
    memberId => memberId.toString() === userId.toString()
  );
};

// Index for efficient member queries
roomSchema.index({ members: 1 });
roomSchema.index({ createdBy: 1 });
roomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

/**
 * Check if room is expired
 */
roomSchema.methods.checkExpiration = function() {
  if (this.expiresAt && new Date() > this.expiresAt) {
    this.isExpired = true;
    return true;
  }
  return false;
};

/**
 * Set expiration time
 */
roomSchema.methods.setExpiration = function(minutes) {
  if (minutes >= 5 && minutes <= 60) {
    this.expirationMinutes = minutes;
    this.expiresAt = new Date(Date.now() + minutes * 60 * 1000);
    return true;
  }
  return false;
};

const Room = mongoose.model('Room', roomSchema);

export default Room;


