# MongoDB Atlas 512MB Free Tier Optimization Guide

This application has been optimized for MongoDB Atlas's 512MB free tier storage limit.

## Optimizations Implemented

### 1. Database Indexes
- **Messages**: Compound indexes on `(room, timestamp)` and `(sender, timestamp)` for efficient queries
- **Rooms**: Indexes on `members` and `createdBy` for fast membership checks
- **Users**: Indexes on `email` and `username` for quick lookups

### 2. Query Optimizations
- **Lean Queries**: All message queries use `.lean()` to reduce memory usage
- **Field Selection**: Only select necessary fields (`sender`, `text`, `timestamp`)
- **Reduced Limits**: Message history limited to 30 messages (instead of 50) when joining rooms
- **Pagination**: Messages are paginated to prevent loading too much data at once

### 3. Storage Considerations

#### Estimated Storage Usage:
- **User**: ~200 bytes per user
  - Username: ~20 bytes
  - Email: ~30 bytes
  - Password hash: ~60 bytes
  - Metadata: ~90 bytes

- **Room**: ~500 bytes per room
  - Name: ~50 bytes
  - Description: ~100 bytes
  - Members array: ~24 bytes per member
  - Metadata: ~100 bytes

- **Message**: ~200 bytes per message (average)
  - Text: ~100-150 bytes (average)
  - Sender reference: ~12 bytes
  - Room reference: ~12 bytes
  - Timestamp: ~8 bytes
  - Metadata: ~20 bytes

#### Capacity Estimates (512MB = ~536,870,912 bytes):
- **Max Users**: ~2.5 million users
- **Max Rooms**: ~1 million rooms
- **Max Messages**: ~2.5 million messages

**Realistic Usage for Chat App:**
- 1,000 users: ~200 KB
- 100 rooms: ~50 KB
- 100,000 messages: ~20 MB
- **Total: ~20-25 MB** (well within 512MB limit)

### 4. Best Practices for Free Tier

1. **Monitor Storage**: Check MongoDB Atlas dashboard regularly
2. **Clean Old Messages**: Consider implementing message cleanup for very old messages
3. **Limit Message History**: Current limit is 30 messages per room load
4. **Avoid Large Attachments**: This app doesn't support file uploads (keeps storage low)
5. **Index Usage**: All frequently queried fields are indexed

### 5. Optional: Message Cleanup Script

If you need to clean up old messages to save space, you can run:

```javascript
// Clean messages older than 90 days
db.messages.deleteMany({
  timestamp: { $lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }
});
```

Or implement automatic cleanup in your server:

```javascript
// Add to server.js (optional)
setInterval(async () => {
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  await Message.deleteMany({ timestamp: { $lt: ninetyDaysAgo } });
  console.log('Cleaned up old messages');
}, 24 * 60 * 60 * 1000); // Run daily
```

### 6. Monitoring

Check your Atlas dashboard for:
- **Storage Size**: Should stay well under 512MB
- **Index Size**: Should be minimal (~1-5% of data size)
- **Query Performance**: Should be fast with proper indexes
- **Connection Count**: Free tier allows up to 500 connections

### 7. Performance Tips

- Use connection pooling (handled by Mongoose)
- Keep message history limits reasonable
- Use pagination for large data sets
- Monitor slow queries in Atlas dashboard

## Current Configuration

- **Message History Limit**: 30 messages per room load
- **Max Message Length**: 5,000 characters
- **Connection Pool**: Default Mongoose settings
- **Indexes**: Optimized for common queries

Your 512MB free tier should easily handle thousands of users and millions of messages!

