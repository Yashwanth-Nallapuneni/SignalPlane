# Environment Variables Setup

Copy this file to `.env` and fill in the values:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/dlt-chat
# For production, use: mongodb+srv://username:password@cluster.mongodb.net/dlt-chat

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

## Generating JWT Secret

Generate a secure random string for JWT_SECRET:

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Using OpenSSL
openssl rand -hex 64

# Using Python
python3 -c "import secrets; print(secrets.token_hex(64))"
```


