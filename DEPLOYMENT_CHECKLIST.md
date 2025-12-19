# Deployment Checklist

Use this checklist when deploying the DLT Chat application to production.

## Pre-Deployment

- [ ] All tests pass (`npm test` in backend)
- [ ] Code is pushed to GitHub repository
- [ ] Environment variables are documented
- [ ] MongoDB Atlas account created (or database ready)
- [ ] Domain names decided (if using custom domains)

## Backend Deployment (Render/Koyeb)

### MongoDB Setup
- [ ] MongoDB Atlas cluster created
- [ ] Database user created with appropriate permissions
- [ ] Network access configured (IP whitelist or 0.0.0.0/0 for all)
- [ ] Connection string obtained

### Render Deployment
- [ ] GitHub repository connected to Render
- [ ] New Web Service created
- [ ] Environment variables set:
  - [ ] `NODE_ENV=production`
  - [ ] `PORT=3000` (or use Render's default)
  - [ ] `MONGODB_URI` (your MongoDB Atlas connection string)
  - [ ] `JWT_SECRET` (strong random string, 64+ characters)
  - [ ] `JWT_EXPIRES_IN=7d`
  - [ ] `FRONTEND_URL` (your frontend URL)
- [ ] Build command: `npm install`
- [ ] Start command: `npm start`
- [ ] Root directory: `backend`
- [ ] Service deployed successfully
- [ ] Backend URL noted (e.g., `https://dlt-chat-backend.onrender.com`)

### Koyeb Deployment (Alternative)
- [ ] GitHub repository connected to Koyeb
- [ ] New App created
- [ ] Service configured:
  - [ ] Build command: `cd backend && npm install`
  - [ ] Run command: `cd backend && npm start`
  - [ ] Port: 3000
- [ ] Environment variables set (same as Render)
- [ ] Service deployed successfully

### Backend Verification
- [ ] Health check endpoint works: `https://your-backend-url.com/health`
- [ ] Can register a user via API
- [ ] Can login and receive JWT token
- [ ] CORS configured correctly

## Frontend Deployment (Vercel)

### Vercel Setup
- [ ] GitHub repository connected to Vercel
- [ ] New project created
- [ ] Framework preset: Vite
- [ ] Root directory: `frontend`
- [ ] Build command: `npm run build`
- [ ] Output directory: `dist`
- [ ] Environment variables set:
  - [ ] `VITE_API_URL` (your backend URL)
  - [ ] `VITE_SOCKET_URL` (your backend URL - same as API)
- [ ] Project deployed successfully
- [ ] Frontend URL noted (e.g., `https://dlt-chat.vercel.app`)

### Update Backend CORS
- [ ] Update `FRONTEND_URL` in backend environment variables to match Vercel URL
- [ ] Redeploy backend (if needed)

### Frontend Verification
- [ ] Frontend loads without errors
- [ ] Can register a new user
- [ ] Can login
- [ ] Can create/join rooms
- [ ] Can send/receive messages
- [ ] WebSocket connection shows as connected
- [ ] Typing indicators work

## Post-Deployment

### Security Checks
- [ ] All environment variables are set (not using defaults)
- [ ] JWT_SECRET is strong and unique
- [ ] MongoDB connection uses authentication
- [ ] HTTPS/WSS is working (check browser padlock icon)
- [ ] CORS only allows your frontend domain

### Performance Checks
- [ ] Response times are reasonable (< 500ms for API calls)
- [ ] WebSocket connections establish quickly (< 2s)
- [ ] Messages deliver in real-time
- [ ] No console errors in browser

### Monitoring Setup (Optional but Recommended)
- [ ] Error tracking configured (e.g., Sentry)
- [ ] Application monitoring set up (e.g., New Relic, Datadog)
- [ ] Database monitoring enabled
- [ ] Logging configured

### Documentation
- [ ] Update README with production URLs
- [ ] Document any custom configurations
- [ ] Note any limitations or known issues

## Troubleshooting

### Backend Issues
- **502 Bad Gateway**: Check logs, verify server is running
- **CORS errors**: Verify FRONTEND_URL matches exactly
- **Database connection errors**: Check MongoDB Atlas network access
- **Authentication fails**: Verify JWT_SECRET is set

### Frontend Issues
- **API calls fail**: Check VITE_API_URL matches backend URL
- **WebSocket won't connect**: Check VITE_SOCKET_URL and CORS settings
- **Build fails**: Check Node.js version (needs 18+)

### General Issues
- **Messages not appearing**: Check WebSocket connection status
- **Users can't join rooms**: Verify MongoDB connection and room creation
- **Slow performance**: Check database indexes, consider scaling

## Rollback Plan

If deployment fails:
1. Keep previous version running
2. Fix issues locally
3. Test thoroughly
4. Redeploy with fixes

## Success Criteria

✅ All checklist items completed
✅ Application fully functional in production
✅ No errors in browser console
✅ Real-time messaging works correctly
✅ Users can register, login, and chat

---

**Ready to deploy!** Follow this checklist step by step for a smooth deployment experience.


