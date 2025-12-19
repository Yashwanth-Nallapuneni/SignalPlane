# Quick Start Guide

Get the DLT Chat application running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- MongoDB running locally OR MongoDB Atlas account
- Git

## Step 1: Install Dependencies

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Step 2: Configure Environment Variables

### Backend
```bash
cd backend
# Copy the example file (or create .env manually)
# See ENV_SETUP.md for details

# Minimum required variables:
echo "MONGODB_URI=mongodb://localhost:27017/dlt-chat" > .env
echo "JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")" >> .env
echo "FRONTEND_URL=http://localhost:5173" >> .env
```

### Frontend (Optional - defaults work for local dev)
```bash
cd frontend
echo "VITE_API_URL=http://localhost:3000" > .env
echo "VITE_SOCKET_URL=http://localhost:3000" >> .env
```

## Step 3: Start MongoDB

**macOS (Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

**Windows:**
```bash
net start MongoDB
```

**Or use MongoDB Atlas** (cloud) - see README.md for setup.

## Step 4: Start Backend

```bash
cd backend
npm start
# Or for development with auto-reload:
npm run dev
```

Backend should start on `http://localhost:3000`

## Step 5: Start Frontend

```bash
cd frontend
npm run dev
```

Frontend should start on `http://localhost:5173`

## Step 6: Use the Application

1. Open `http://localhost:5173` in your browser
2. Click "Sign up" to create an account
3. Create a room or join an existing one
4. Start chatting!

## Troubleshooting

**Backend won't start?**
- Check MongoDB is running: `mongosh` (should connect)
- Verify .env file exists with MONGODB_URI
- Check port 3000 is not in use

**Frontend can't connect?**
- Verify backend is running on port 3000
- Check browser console for errors
- Verify CORS settings in backend

**Still stuck?**
See the full README.md for detailed documentation.


