# Frontend Environment Variables Setup

Create a `.env` file in the frontend directory with:

```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
```

For production, update these to your deployed backend URLs:

```env
VITE_API_URL=https://your-backend.onrender.com
VITE_SOCKET_URL=https://your-backend.onrender.com
```

Note: Vite requires the `VITE_` prefix for environment variables to be exposed to the client.


