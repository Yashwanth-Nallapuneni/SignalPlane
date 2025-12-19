import mongoose from 'mongoose';
import Message from '../models/Message.js';
import Room from '../models/Room.js';
import User from '../models/User.js';

/**
 * Message Model Unit Tests
 * Tests for message saving and retrieval
 */

describe('Message Model', () => {
  let testUser;
  let testRoom;

  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dlt-chat-test';
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    // Clean up
    await Message.deleteMany({});
    await Room.deleteMany({});
    await User.deleteMany({});

    // Create test user
    testUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    await testUser.save();

    // Create test room
    testRoom = new Room({
      name: 'Test Room',
      createdBy: testUser._id,
      members: [testUser._id]
    });
    await testRoom.save();
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Message Creation', () => {
    it('should create a message successfully', async () => {
      const message = new Message({
        sender: testUser._id,
        room: testRoom._id,
        text: 'Test message'
      });

      const savedMessage = await message.save();
      expect(savedMessage._id).toBeDefined();
      expect(savedMessage.text).toBe('Test message');
      expect(savedMessage.timestamp).toBeDefined();
    });

    it('should fail without required fields', async () => {
      const message = new Message({
        text: 'Test message'
      });

      await expect(message.save()).rejects.toThrow();
    });

    it('should enforce max length for text', async () => {
      const longText = 'a'.repeat(5001);
      const message = new Message({
        sender: testUser._id,
        room: testRoom._id,
        text: longText
      });

      await expect(message.save()).rejects.toThrow();
    });
  });

  describe('getRoomMessages static method', () => {
    beforeEach(async () => {
      // Create multiple messages
      const messages = [];
      for (let i = 0; i < 10; i++) {
        messages.push({
          sender: testUser._id,
          room: testRoom._id,
          text: `Message ${i}`,
          timestamp: new Date(Date.now() - (10 - i) * 1000) // Different timestamps
        });
      }
      await Message.insertMany(messages);
    });

    it('should retrieve messages for a room', async () => {
      const messages = await Message.getRoomMessages(testRoom._id);
      expect(messages.length).toBeGreaterThan(0);
      expect(messages.length).toBeLessThanOrEqual(50);
    });

    it('should limit messages by limit parameter', async () => {
      const messages = await Message.getRoomMessages(testRoom._id, 5);
      expect(messages.length).toBeLessThanOrEqual(5);
    });

    it('should retrieve messages in descending order by timestamp', async () => {
      const messages = await Message.getRoomMessages(testRoom._id);
      if (messages.length > 1) {
        expect(messages[0].timestamp.getTime()).toBeGreaterThanOrEqual(
          messages[1].timestamp.getTime()
        );
      }
    });
  });
});


