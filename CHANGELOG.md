# Changelog - Enhanced DLT Chat Application

## New Features Added

### 1. Fixed Login Issues
- ✅ Improved email normalization for case-insensitive login
- ✅ Better error messages for failed authentication
- ✅ Fixed token handling across multiple browsers

### 2. Room Expiration System
- ✅ Rooms can be set to expire after 5-60 minutes
- ✅ Automatic cleanup of expired rooms and messages
- ✅ TTL index for automatic MongoDB deletion
- ✅ Visual indicators for expiring rooms

### 3. Secret Rooms
- ✅ Rooms can be marked as "secret" requiring a code to join
- ✅ Secret code protection (3-20 characters)
- ✅ Visual indicators for secret rooms

### 4. Enhanced UI Design
- ✅ Modern dark theme with gradient backgrounds
- ✅ Improved color scheme (indigo/purple theme)
- ✅ Better visual hierarchy and spacing
- ✅ Enhanced card designs and shadows

### 5. Advanced Features
- ✅ Room expiration timer display
- ✅ Secret room protection
- ✅ Automatic cleanup job (runs hourly)
- ✅ Better error handling and user feedback

### 6. Database Optimizations
- ✅ Automatic cleanup of expired rooms
- ✅ Message deletion when rooms expire
- ✅ Optimized for 512MB MongoDB Atlas free tier

## Technical Improvements

### Backend
- Added room expiration fields to Room model
- Implemented cleanup utilities for expired rooms
- Added secret room functionality
- Improved authentication error handling
- Added automatic cleanup job (runs every hour)

### Frontend
- Updated color scheme to modern dark theme
- Added expiration timer UI
- Added secret room creation form
- Improved error messages
- Better visual feedback

## Files Modified

### Backend
- `backend/models/Room.js` - Added expiration and secret fields
- `backend/routes/auth.js` - Fixed login email normalization
- `backend/routes/rooms.js` - Added expiration and secret support
- `backend/server.js` - Added cleanup job and expiration checks
- `backend/utils/roomCleanup.js` - New cleanup utility

### Frontend
- `frontend/src/index.css` - Updated color scheme
- `frontend/src/pages/RoomList.jsx` - Added expiration and secret UI
- `frontend/src/context/AuthContext.jsx` - Improved error handling

## Usage

### Creating a Room with Expiration
1. Click "Create Room"
2. Enter room name and description
3. Select expiration time (5-60 minutes or none)
4. Optionally enable "Secret Room" and set a code
5. Click "Create Room"

### Joining a Secret Room
1. Find a secret room (marked with 🔒)
2. Click "Join Secret Room"
3. Enter the secret code when prompted
4. Access granted if code is correct

### Room Expiration
- Expired rooms are automatically deleted
- Messages in expired rooms are also deleted
- Cleanup runs every hour automatically
- Rooms show expiration countdown

## Database Space Management

The cleanup system automatically:
- Deletes expired rooms
- Deletes all messages in expired rooms
- Frees up MongoDB Atlas storage space
- Runs every hour to keep database clean

This ensures the 512MB free tier stays within limits.

