import Room from '../models/Room.js';
import Message from '../models/Message.js';

/**
 * Cleanup expired rooms and their messages
 * This should be run periodically to free up database space
 */
export const cleanupExpiredRooms = async () => {
  try {
    const now = new Date();
    
    // Find expired rooms
    const expiredRooms = await Room.find({
      $or: [
        { expiresAt: { $lte: now } },
        { isExpired: true }
      ]
    });

    console.log(`Found ${expiredRooms.length} expired rooms to clean up`);

    for (const room of expiredRooms) {
      // Delete all messages in the room
      const deletedMessages = await Message.deleteMany({ room: room._id });
      console.log(`Deleted ${deletedMessages.deletedCount} messages from room: ${room.name}`);

      // Delete the room itself
      await Room.deleteOne({ _id: room._id });
      console.log(`Deleted expired room: ${room.name}`);
    }

    return {
      roomsDeleted: expiredRooms.length,
      messagesDeleted: expiredRooms.reduce((sum, room) => sum + (room.messageCount || 0), 0)
    };
  } catch (error) {
    console.error('Error cleaning up expired rooms:', error);
    throw error;
  }
};

/**
 * Mark rooms as expired (called periodically)
 */
export const markExpiredRooms = async () => {
  try {
    const now = new Date();
    const result = await Room.updateMany(
      {
        expiresAt: { $lte: now },
        isExpired: false
      },
      {
        $set: { isExpired: true }
      }
    );
    
    console.log(`Marked ${result.modifiedCount} rooms as expired`);
    return result.modifiedCount;
  } catch (error) {
    console.error('Error marking expired rooms:', error);
    throw error;
  }
};

