# Set MongoDB Password

Your backend is trying to connect but the password placeholder `<db_password>` needs to be replaced.

## Quick Fix:

**Edit `backend/.env` and replace `<db_password>` with your actual MongoDB Atlas password**

Or use this command (replace YOUR_PASSWORD with your actual password):

```bash
cd backend
# Option 1: Using sed (URL-encode special characters first)
sed -i.bak 's|<db_password>|YOUR_PASSWORD|g' .env

# Option 2: Manual edit
nano .env
# Find the line with MONGODB_URI and replace <db_password>
```

**Note:** If your password contains special characters like `@`, `#`, `%`, etc., they need to be URL-encoded:
- `@` becomes `%40`
- `#` becomes `%23`
- `%` becomes `%25`
- etc.

After updating, the server will automatically connect when restarted.

