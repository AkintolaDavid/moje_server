# Moje Email Setup Guide

## 🎯 Quick Setup for cPanel Email

### Step 1: Create Email Account in cPanel

1. Login to your cPanel
2. Go to **Email Accounts**
3. Create a new email: `noreply@yourdomain.com`
4. Set a strong password
5. Note down the SMTP settings (usually shown in cPanel)

### Step 2: Configure Server

1. Copy the environment file:

```bash
cp env.example .env
```

2. Edit `.env` with your cPanel settings:

```env
# Your cPanel SMTP settings
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your-email-password

# Server settings
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com

# All emails go to mojeteams@gmail.com
ADMIN_EMAIL=mojeteams@gmail.com
FROM_EMAIL=noreply@yourdomain.com
```

### Step 3: Install and Run

```bash
npm install
npm start
```

### Step 4: Update Frontend

Add to your frontend `.env`:

```env
VITE_BASE_URL=https://yourdomain.com:5000
```

## 📧 What Happens Now

### Contact Form:

- ✅ User fills contact form
- ✅ Email sent to **mojeteams@gmail.com** with contact details
- ✅ User gets confirmation email

### Newsletter:

- ✅ User subscribes to newsletter
- ✅ Email sent to **mojeteams@gmail.com** with subscriber details
- ✅ User gets welcome email

## 🔧 Testing

Test your setup:

```bash
# Test contact form
curl -X POST https://yourdomain.com:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","message":"Test message"}'

# Test newsletter
curl -X POST https://yourdomain.com:5000/api/newsletter \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

## 🚀 Deployment Options

### Option 1: cPanel with Node.js

1. Upload server files to cPanel
2. Use cPanel Terminal to run: `npm install && npm start`
3. Set up subdomain or port forwarding

### Option 2: VPS/Cloud Server

1. Upload files to your server
2. Install PM2: `npm install -g pm2`
3. Run: `pm2 start server.js --name "moje-email"`
4. Set up reverse proxy with Nginx

## 📱 Frontend Integration

Your forms are already configured! Just make sure your frontend `.env` has:

```env
VITE_BASE_URL=https://yourdomain.com:5000
```

## ✅ All Set!

- Contact forms → **mojeteams@gmail.com**
- Newsletter subscriptions → **mojeteams@gmail.com**
- Users get confirmation emails
- No database needed!
- Works with any cPanel hosting
