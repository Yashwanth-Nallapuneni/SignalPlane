# DLT Chat - Real-Time Distributed Messaging Application

A full-stack real-time chat/messaging application built with Node.js, Socket.IO, React, and MongoDB. Features secure WebSocket connections, JWT authentication, room-based messaging, and a modern React UI.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [WebSocket Events](#websocket-events)
- [Deployment](#deployment)
- [Testing](#testing)
- [Security & HTTPS/WSS](#security--httpswss)
- [Performance Notes](#performance-notes)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Project Overview

DLT Chat is a production-ready real-time messaging application that demonstrates modern web development practices including:

- **Real-time bidirectional communication** via WebSockets
- **Secure authentication** with JWT tokens
- **Room-based chat** with member management
- **Persistent message storage** in MongoDB
- **Encrypted connections** via WSS (WebSocket Secure)
- **Responsive UI** with React and modern CSS
- **Comprehensive testing** including stress tests

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Login  │  │ Register │  │Room List │  │Chat Room │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│       │              │              │              │         │
│       └──────────────┴──────────────┴──────────────┘         │
│                          │                                    │
│              ┌───────────▼───────────┐                       │
│              │  Socket.IO Client     │                       │
│              │  + Auth Context       │                       │
│              └───────────┬───────────┘                       │
└──────────────────────────┼──────────────────────────────────┘
                           │
                    WSS (Secure WebSocket)
                    + REST API (HTTPS)
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                     SERVER (Node.js)                        │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Express Server                        │    │
│  │  ┌──────────────┐         ┌──────────────┐       │    │
│  │  │  REST API    │         │  Socket.IO   │       │    │
│  │  │  /api/auth   │         │  WebSocket   │       │    │
│  │  │  /api/rooms  │         │  Events      │       │    │
│  │  └──────────────┘         └──────────────┘       │    │
│  └────────────────────────────────────────────────────┘    │
│                          │                                    │
│              ┌───────────▼───────────┐                       │
│              │    MongoDB Database   │                       │
│              │  ┌─────┐ ┌─────┐ ┌──┐ │                       │
│              │  │Users│ │Rooms│ │Msg│ │                       │
│              │  └─────┘ └─────┘ └──┘ │                       │
│              └───────────────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

### Component Flow

1. **Authentication Flow**: User registers/logs in → receives JWT → stores token → uses token for API calls and WebSocket auth
2. **Room Flow**: User creates/joins room → joins Socket.IO room → receives messages → can send messages
3. **Message Flow**: User types message → emits via Socket.IO → saved to DB → broadcast to all room members

## ✨ Features

- ✅ User registration and login with JWT authentication
- ✅ Create, join, and leave chat rooms
- ✅ Real-time messaging with Socket.IO
- ✅ Typing indicators
- ✅ Message persistence in MongoDB
- ✅ Secure WebSocket connections (WSS)
- ✅ Responsive React UI
- ✅ User notifications for room events
- ✅ Member management in rooms
- ✅ Message history retrieval
- ✅ Error handling and validation

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Socket.IO** - WebSocket library for real-time communication
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT (jsonwebtoken)** - Authentication tokens
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **express-validator** - Input validation

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Socket.IO Client** - WebSocket client
- **Axios** - HTTP client
- **CSS Modules** - Styling

### Deployment
- **Render/Koyeb** - Backend hosting
- **Vercel** - Frontend hosting
- **MongoDB Atlas** - Cloud database (recommended for production)

## 📁 Project Structure

```
DLT-chat/
├── backend/
│   ├── models/
│   │   ├── User.js          # User model with password hashing
│   │   ├── Room.js          # Room model with member management
│   │   └── Message.js       # Message model with query methods
│   ├── routes/
│   │   ├── auth.js          # Authentication routes (register, login, me)
│   │   └── rooms.js         # Room routes (CRUD, join, leave)
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── tests/
│   │   ├── auth.test.js     # Authentication unit tests
│   │   ├── messages.test.js # Message model tests
│   │   ├── stress-test.js   # WebSocket stress test script
│   │   └── jest.config.js   # Jest configuration
│   ├── server.js            # Main server file with Socket.IO
│   ├── package.json
│   ├── Dockerfile
│   ├── render.yaml          # Render deployment config
│   ├── koyeb.yaml           # Koyeb deployment config
│   └── .env.example         # Environment variables template
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── PrivateRoute.jsx  # Protected route component
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Authentication state management
│   │   │   └── SocketContext.jsx # Socket.IO connection management
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── Register.jsx      # Registration page
│   │   │   ├── RoomList.jsx      # Room listing page
│   │   │   └── ChatRoom.jsx      # Chat interface
│   │   ├── styles/
│   │   │   ├── Login.css
│   │   │   ├── Register.css
│   │   │   ├── RoomList.css
│   │   │   └── ChatRoom.css
│   │   ├── App.jsx              # Main app component
│   │   ├── App.css
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json             # Vercel deployment config
│   └── index.html
│
└── README.md                   # This file
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+ installed
- MongoDB instance (local or MongoDB Atlas)
- Git

### Local Development Setup

#### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd DLT-chat
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables template
cp .env.example .env

# Edit .env file with your configuration
# Required variables:
# - MONGODB_URI (e.g., mongodb://localhost:27017/dlt-chat)
# - JWT_SECRET (generate a strong random string)
# - FRONTEND_URL (e.g., http://localhost:5173)

# Start MongoDB (if running locally)
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
# Windows: net start MongoDB

# Start the server
npm start

# Or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:3000`

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file (optional, defaults work for local dev)
echo "VITE_API_URL=http://localhost:3000" > .env
echo "VITE_SOCKET_URL=http://localhost:3000" >> .env

# Start development server
npm run dev
```

The frontend will run on `http://localhost:5173`

#### 4. Access the Application

1. Open `http://localhost:5173` in your browser
2. Register a new account
3. Create or join a room
4. Start chatting!

### Docker Setup (Optional)

```bash
cd backend

# Build Docker image
docker build -t dlt-chat-backend .

# Run container
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/dlt-chat \
  -e JWT_SECRET=your-secret-key \
  -e FRONTEND_URL=http://localhost:5173 \
  dlt-chat-backend
```

## 📡 API Documentation

### Base URL
```
Development: http://localhost:3000
Production: https://your-backend-url.com
```

### Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Endpoints

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com"
    }
  }
}
```

#### POST /api/auth/login
Login user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Same as register endpoint.

#### GET /api/auth/me
Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastActiveAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### GET /api/rooms
Get all rooms or rooms where user is a member.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `myRooms` (optional): If `true`, only returns rooms where user is a member

**Response:**
```json
{
  "success": true,
  "data": {
    "rooms": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "General",
        "description": "General discussion",
        "createdBy": {
          "_id": "507f1f77bcf86cd799439011",
          "username": "johndoe"
        },
        "members": [
          {
            "_id": "507f1f77bcf86cd799439011",
            "username": "johndoe"
          }
        ],
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

#### GET /api/rooms/:roomId
Get a specific room by ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** Same structure as room object in GET /api/rooms

#### POST /api/rooms
Create a new room.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "My Room",
  "description": "Room description (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "room": { /* room object */ }
  }
}
```

#### POST /api/rooms/:roomId/join
Join a room.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Joined room successfully",
  "data": {
    "room": { /* room object */ }
  }
}
```

#### POST /api/rooms/:roomId/leave
Leave a room.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Left room successfully",
  "data": {
    "room": { /* room object */ }
  }
}
```

## 🔌 WebSocket Events

### Connection

The client must connect with authentication token:
```javascript
const socket = io(SERVER_URL, {
  auth: { token: 'your-jwt-token' }
});
```

### Client-to-Server Events

#### join_room
Join a chat room.

**Payload:**
```json
{
  "roomId": "507f1f77bcf86cd799439012"
}
```

**Server Response:** `room_joined` event

#### leave_room
Leave a chat room.

**Payload:**
```json
{
  "roomId": "507f1f77bcf86cd799439012"
}
```

**Server Response:** `room_left` event

#### send_message
Send a message to a room.

**Payload:**
```json
{
  "roomId": "507f1f77bcf86cd799439012",
  "text": "Hello, world!"
}
```

**Server Response:** Broadcasts `new_message` event to all room members

#### typing
Send typing indicator.

**Payload:**
```json
{
  "roomId": "507f1f77bcf86cd799439012",
  "isTyping": true
}
```

**Server Response:** Broadcasts `user_typing` event to other room members

### Server-to-Client Events

#### connected
Connection confirmation after authentication.

**Payload:**
```json
{
  "message": "Connected to chat server",
  "userId": "507f1f77bcf86cd799439011",
  "username": "johndoe"
}
```

#### room_joined
Confirmation that room was joined.

**Payload:**
```json
{
  "roomId": "507f1f77bcf86cd799439012",
  "roomName": "General"
}
```

#### room_messages
Initial messages when joining a room.

**Payload:**
```json
{
  "roomId": "507f1f77bcf86cd799439012",
  "messages": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "sender": {
        "_id": "507f1f77bcf86cd799439011",
        "username": "johndoe"
      },
      "room": "507f1f77bcf86cd799439012",
      "text": "Hello!",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### new_message
New message received in room.

**Payload:**
```json
{
  "message": {
    "_id": "507f1f77bcf86cd799439013",
    "sender": {
      "_id": "507f1f77bcf86cd799439011",
      "username": "johndoe"
    },
    "room": "507f1f77bcf86cd799439012",
    "text": "Hello, world!",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

#### user_typing
User typing indicator.

**Payload:**
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "username": "johndoe",
  "roomId": "507f1f77bcf86cd799439012",
  "isTyping": true
}
```

#### user_joined
User joined the room.

**Payload:**
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "username": "johndoe",
  "roomId": "507f1f77bcf86cd799439012"
}
```

#### user_left
User left the room.

**Payload:** Same as `user_joined`

#### error
Error occurred.

**Payload:**
```json
{
  "message": "Error description"
}
```

## 🚢 Deployment

### Backend Deployment to Render

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up/login with GitHub

3. **Create New Web Service**
   - Click "New" → "Web Service"
   - Connect your GitHub repository
   - Select the repository

4. **Configure Service**
   - **Name**: `dlt-chat-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `backend`

5. **Set Environment Variables**
   Click "Advanced" → "Add Environment Variable":
   ```
   NODE_ENV=production
   PORT=3000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dlt-chat
   JWT_SECRET=your-super-secret-jwt-key-change-this
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=https://your-frontend.vercel.app
   ```

6. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note the service URL (e.g., `https://dlt-chat-backend.onrender.com`)

### Alternative: Backend Deployment to Koyeb

1. **Install Koyeb CLI** (optional)
   ```bash
   curl -fsSL https://koyeb.com/cli.sh | sh
   ```

2. **Deploy via Koyeb Dashboard**
   - Go to [koyeb.com](https://www.koyeb.com)
   - Click "Create App" → "GitHub"
   - Connect repository
   - Set service directory to `backend`
   - Configure environment variables (same as Render)
   - Deploy

3. **Or use Koyeb CLI**
   ```bash
   koyeb apps create dlt-chat-backend
   koyeb services create \
     --app dlt-chat-backend \
     --git github/your-username/dlt-chat \
     --git-branch main \
     --git-build-command "cd backend && npm install" \
     --git-run-command "cd backend && npm start" \
     --ports 3000:http \
     --env MONGODB_URI=your-mongo-uri \
     --env JWT_SECRET=your-secret \
     --env FRONTEND_URL=your-frontend-url
   ```

### Frontend Deployment to Vercel

1. **Push frontend code to GitHub** (if not already done)

2. **Install Vercel CLI** (optional)
   ```bash
   npm i -g vercel
   ```

3. **Deploy via Vercel Dashboard**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Configure project:
     - **Framework Preset**: Vite
     - **Root Directory**: `frontend`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`

4. **Set Environment Variables**
   In project settings → Environment Variables:
   ```
   VITE_API_URL=https://your-backend-url.onrender.com
   VITE_SOCKET_URL=https://your-backend-url.onrender.com
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for deployment
   - Your app will be available at `https://your-app.vercel.app`

6. **Update Backend CORS**
   - Update `FRONTEND_URL` in backend environment variables to your Vercel URL
   - Redeploy backend if needed

### MongoDB Atlas Setup (Recommended for Production)

1. **Create MongoDB Atlas Account**
   - Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Create free cluster

2. **Configure Database**
   - Create database user
   - Whitelist IP addresses (0.0.0.0/0 for all, or specific IPs)
   - Get connection string:
     ```
     mongodb+srv://username:password@cluster.mongodb.net/dlt-chat
     ```

3. **Use in Environment Variables**
   - Use the connection string as `MONGODB_URI` in your backend deployment

## 🔒 Security & HTTPS/WSS

### HTTPS/WSS Setup

When deployed to Render, Koyeb, or Vercel, HTTPS is automatically enabled:

1. **Backend (Render/Koyeb)**
   - These platforms provide SSL certificates automatically
   - Your API will be available at `https://your-backend.onrender.com`
   - Socket.IO will automatically use WSS (secure WebSocket) when the page is loaded via HTTPS

2. **Frontend (Vercel)**
   - Vercel provides SSL certificates automatically
   - Your app will be available at `https://your-app.vercel.app`

3. **Socket.IO WSS Configuration**
   - Socket.IO client automatically uses WSS when connecting to HTTPS URLs
   - No additional configuration needed

### Security Best Practices Implemented

- ✅ **Password Hashing**: bcrypt with salt rounds
- ✅ **JWT Tokens**: Secure token-based authentication
- ✅ **Helmet**: Security headers middleware
- ✅ **CORS**: Configured for specific origins
- ✅ **Input Validation**: express-validator for all inputs
- ✅ **Environment Variables**: Sensitive data in .env
- ✅ **HTTPS/WSS**: Secure connections in production

### Additional Security Recommendations

1. **Rate Limiting**: Add rate limiting middleware (e.g., express-rate-limit)
2. **Token Refresh**: Implement token refresh mechanism
3. **Input Sanitization**: Add HTML sanitization for message content
4. **CORS**: Restrict CORS to specific domains in production
5. **Database Indexes**: Ensure proper indexes for performance
6. **Monitoring**: Add error tracking (e.g., Sentry)

## 🧪 Testing

### Running Unit Tests

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

### Running Stress Tests

The stress test simulates multiple concurrent WebSocket connections:

```bash
cd backend

# First, get a JWT token (register/login via API)
# Then run stress test:
node tests/stress-test.js \
  --clients 100 \
  --messages 10 \
  --room <roomId> \
  --token <your-jwt-token> \
  --url http://localhost:3000
```

**Stress Test Parameters:**
- `--clients`: Number of concurrent clients (default: 100)
- `--messages`: Messages per client (default: 10)
- `--room`: Room ID to test with (required)
- `--token`: JWT token for authentication (required)
- `--url`: Server URL (default: http://localhost:3000)

**Interpreting Results:**
- **Successful connections**: Should be close to total clients
- **Messages sent/received**: Should match expected counts
- **Errors**: Should be minimal
- **Messages per second**: Higher is better (indicates throughput)
- **Connection time**: Should be reasonable (< 5s for 100 clients)

**Example Output:**
```
============================================================
WebSocket Stress Test
============================================================
Server URL: http://localhost:3000
Number of clients: 100
Messages per client: 10
Room ID: 507f1f77bcf86cd799439012
============================================================

Creating 100 clients...
Successfully connected 100/100 clients

Sending 10 messages from each client...
Waiting for messages to propagate...

============================================================
Test Results
============================================================
Total time: 15.23s
Successful connections: 100/100
Total messages sent: 1000
Total messages received: 1000
Total errors: 0
Messages per second: 65.66
Average latency per message: 15.23ms
============================================================
```

### Expected Performance

- **100 concurrent clients**: Should handle smoothly
- **1000 concurrent clients**: May require scaling
- **Message latency**: < 100ms under normal load
- **Connection time**: < 2s per client

## 📊 Performance Notes

### Backend Performance

1. **Database Indexes**: Ensure indexes on frequently queried fields:
   - `Message.room` + `Message.timestamp` (compound index)
   - `Message.sender`
   - `Room.members`

2. **Connection Pooling**: MongoDB connection pooling is handled by Mongoose

3. **Socket.IO Scaling**: For horizontal scaling, use Redis adapter:
   ```javascript
   const { createAdapter } = require("@socket.io/redis-adapter");
   const { createClient } = require("redis");
   
   const pubClient = createClient({ url: "redis://..." });
   const subClient = pubClient.duplicate();
   
   await Promise.all([pubClient.connect(), subClient.connect()]);
   io.adapter(createAdapter(pubClient, subClient));
   ```

4. **Message Pagination**: Messages are limited to 50 per request (configurable)

### Frontend Performance

1. **Code Splitting**: Consider React.lazy() for route-based code splitting
2. **Message Virtualization**: For rooms with many messages, use react-window
3. **Debouncing**: Typing indicators are debounced (3s timeout)

### Monitoring Recommendations

- Use application monitoring (e.g., New Relic, Datadog)
- Monitor MongoDB connection pool usage
- Track WebSocket connection counts
- Monitor message throughput
- Set up alerts for high error rates

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**Backend won't start:**
- Check MongoDB is running and accessible
- Verify environment variables are set correctly
- Check port 3000 is not already in use

**Frontend can't connect to backend:**
- Verify backend is running
- Check CORS settings match frontend URL
- Verify API URL in frontend .env

**WebSocket connection fails:**
- Ensure JWT token is valid
- Check Socket.IO URL matches backend URL
- Verify WSS is enabled in production

**Messages not appearing:**
- Check user is member of room
- Verify Socket.IO room join was successful
- Check browser console for errors

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ for real-time communication**


