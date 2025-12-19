import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import roomRoutes from './routes/rooms.js';

// Import models
import Room from './models/Room.js';
import Message from './models/Message.js';

// Import middleware
import { authenticateSocket } from './middleware/auth.js';

// Import cleanup utilities
import { cleanupExpiredRooms, markExpiredRooms } from './utils/roomCleanup.js';

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket.IO configuration with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for Socket.IO
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Socket.IO authentication middleware
io.use(authenticateSocket);

// Store active users and their rooms
const activeUsers = new Map(); // userId -> socketId
const userRooms = new Map(); // userId -> Set of roomIds

/**
 * Socket.IO connection handler
 */
io.on('connection', (socket) => {
  const userId = socket.userId;
  const username = socket.username;

  console.log(`User connected: ${username} (${userId})`);

  // Track active user
  activeUsers.set(userId, socket.id);

  // Emit connection confirmation
  socket.emit('connected', {
    message: 'Connected to chat server',
    userId,
    username
  });

  /**
   * Join a room
   * Event: join_room
   * Payload: { roomId: string }
   */
  socket.on('join_room', async (data) => {
    try {
      const { roomId } = data;

      if (!roomId) {
        return socket.emit('error', { message: 'Room ID is required' });
      }

      // Verify room exists and user is a member
      const room = await Room.findById(roomId);

      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      // Check if room is expired
      if (room.checkExpiration() || room.isExpired) {
        await room.save(); // Save the expired status
        return socket.emit('error', { message: 'This room has expired' });
      }

      if (!room.isMember(userId)) {
        return socket.emit('error', { message: 'You are not a member of this room' });
      }

      // Join the socket room
      socket.join(roomId);

      // Track user's rooms
      if (!userRooms.has(userId)) {
        userRooms.set(userId, new Set());
      }
      userRooms.get(userId).add(roomId);

      // Notify others in the room
      socket.to(roomId).emit('user_joined', {
        userId,
        username,
        roomId
      });

      // Send confirmation to user
      socket.emit('room_joined', {
        roomId,
        roomName: room.name
      });

      // Send recent messages for the room (limited to 30 for free tier optimization)
      const messages = await Message.getRoomMessages(roomId, 30);
      socket.emit('room_messages', {
        roomId,
        messages: messages.reverse() // Reverse to show oldest first
      });

      console.log(`${username} joined room: ${room.name} (${roomId})`);
    } catch (error) {
      console.error('Join room error:', error);
      socket.emit('error', { message: 'Error joining room' });
    }
  });

  /**
   * Leave a room
   * Event: leave_room
   * Payload: { roomId: string }
   */
  socket.on('leave_room', async (data) => {
    try {
      const { roomId } = data;

      if (!roomId) {
        return socket.emit('error', { message: 'Room ID is required' });
      }

      // Leave the socket room
      socket.leave(roomId);

      // Remove from tracking
      if (userRooms.has(userId)) {
        userRooms.get(userId).delete(roomId);
      }

      // Notify others in the room
      socket.to(roomId).emit('user_left', {
        userId,
        username,
        roomId
      });

      // Send confirmation
      socket.emit('room_left', { roomId });

      console.log(`${username} left room: ${roomId}`);
    } catch (error) {
      console.error('Leave room error:', error);
      socket.emit('error', { message: 'Error leaving room' });
    }
  });

  /**
   * Send a message
   * Event: send_message
   * Payload: { roomId: string, text: string }
   */
  socket.on('send_message', async (data) => {
    try {
      const { roomId, text } = data;

      if (!roomId || !text) {
        return socket.emit('error', { message: 'Room ID and message text are required' });
      }

      if (text.trim().length === 0) {
        return socket.emit('error', { message: 'Message cannot be empty' });
      }

      if (text.length > 5000) {
        return socket.emit('error', { message: 'Message is too long (max 5000 characters)' });
      }

      // Verify room exists and user is a member
      const room = await Room.findById(roomId);

      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      if (!room.isMember(userId)) {
        return socket.emit('error', { message: 'You are not a member of this room' });
      }

      // Check if socket is in the room
      const rooms = Array.from(socket.rooms);
      if (!rooms.includes(roomId)) {
        return socket.emit('error', { message: 'You must join the room before sending messages' });
      }

      // Create and save message
      const message = new Message({
        sender: userId,
        room: roomId,
        text: text.trim(),
        timestamp: new Date()
      });

      await message.save();
      await message.populate('sender', 'username');

      // Emit message to all users in the room
      io.to(roomId).emit('new_message', {
        message: {
          _id: message._id,
          sender: {
            _id: message.sender._id,
            username: message.sender.username
          },
          room: message.room,
          text: message.text,
          timestamp: message.timestamp
        }
      });

      console.log(`Message from ${username} in room ${roomId}: ${text.substring(0, 50)}...`);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Error sending message' });
    }
  });

  /**
   * Typing indicator
   * Event: typing
   * Payload: { roomId: string, isTyping: boolean }
   */
  socket.on('typing', (data) => {
    try {
      const { roomId, isTyping } = data;

      if (!roomId) {
        return;
      }

      // Emit typing indicator to others in the room
      socket.to(roomId).emit('user_typing', {
        userId,
        username,
        roomId,
        isTyping
      });
    } catch (error) {
      console.error('Typing indicator error:', error);
    }
  });

  /**
   * Disconnect handler
   */
  socket.on('disconnect', async () => {
    console.log(`User disconnected: ${username} (${userId})`);

    // Remove from active users
    activeUsers.delete(userId);

    // Leave all rooms
    if (userRooms.has(userId)) {
      const rooms = Array.from(userRooms.get(userId));
      rooms.forEach(roomId => {
        socket.to(roomId).emit('user_left', {
          userId,
          username,
          roomId
        });
      });
      userRooms.delete(userId);
    }
  });
});

// MongoDB connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dlt-chat', {
      // Mongoose 6+ doesn't need useNewUrlParser and useUnifiedTopology
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Start server only if not in test environment
const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
      
      // Start cleanup job - run every hour
      setInterval(async () => {
        try {
          await markExpiredRooms();
          await cleanupExpiredRooms();
        } catch (error) {
          console.error('Cleanup job error:', error);
        }
      }, 60 * 60 * 1000); // Every hour
      
      // Run cleanup immediately on startup
      setTimeout(async () => {
        try {
          await markExpiredRooms();
          await cleanupExpiredRooms();
        } catch (error) {
          console.error('Initial cleanup error:', error);
        }
      }, 5000); // After 5 seconds
    });
  });
}

// Export app and server for testing
export { app, server, io };

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

// Export for testing and default export for backward compatibility
export default app;

