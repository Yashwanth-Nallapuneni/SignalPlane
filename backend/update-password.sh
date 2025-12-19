#!/bin/bash
# Helper script to update MongoDB password in .env file

echo "Enter your MongoDB Atlas password:"
read -s PASSWORD

# Escape special characters in password for URL encoding
ESCAPED_PASSWORD=$(printf '%s' "$PASSWORD" | jq -sRr @uri)

# Update .env file
sed -i.bak "s|<db_password>|$ESCAPED_PASSWORD|g" .env

echo "✅ Password updated in .env file"
echo "📝 Backup saved as .env.bak"

