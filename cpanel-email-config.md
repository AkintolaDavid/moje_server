# cPanel Email Configuration Guide

## 📧 Correct cPanel SMTP Settings

Your `server/env` file should look like this:

```env
# cPanel Email Configuration
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your-email-password

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:5173

# Email Templates
ADMIN_EMAIL=mojeteams@gmail.com
FROM_EMAIL=noreply@yourdomain.com
```

## 🔧 How to Get cPanel SMTP Settings:

### Step 1: Create Email Account in cPanel

1. Login to your cPanel
2. Go to **Email Accounts**
3. Click **Create** or **Add Email Account**
4. Create: `noreply@yourdomain.com`
5. Set a strong password
6. Click **Create Account**

### Step 2: Get SMTP Settings

1. In cPanel, go to **Email Accounts**
2. Find your email account
3. Click **Connect Devices** or **Mail Client Manual Settings**
4. Look for **SMTP Settings**:
   - **Server:** `mail.yourdomain.com` (or your domain)
   - **Port:** `587` (TLS)`or`465` (SSL)`
   - **Security:** TLS or SSL
   - **Username:** `noreply@yourdomain.com`
   - **Password:** Your email password

### Step 3: Common cPanel SMTP Settings

**For most cPanel hosting:**

```env
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your-email-password
```

**If port 587 doesn't work, try:**

```env
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your-email-password
```

**Alternative host formats:**

- `mail.yourdomain.com`
- `smtp.yourdomain.com`
- `yourdomain.com` (some hosts use this)

## 🧪 Testing Your Configuration

1. **Update your `server/env` file** with the correct settings
2. **Restart the server:** `node server.js`
3. **Submit the contact form**
4. **Check the server console** for detailed debugging info

## 🔍 Debugging Output

You should see in the console:

```
🔍 CONTACT FORM DEBUG:
📥 Request body: { name: 'Test', email: 'test@example.com', message: 'Hello' }
🌐 Environment variables:
  - SMTP_HOST: mail.yourdomain.com
  - SMTP_PORT: 587
  - SMTP_USER: noreply@yourdomain.com
  - SMTP_PASS: ***SET***
  - NODE_ENV: development
✅ Validation passed, creating transporter...
📧 Transporter created: object
📧 Sending admin email with options: { from: 'noreply@yourdomain.com', to: 'support@getmoje.com', subject: 'New Contact Form Submission from Test' }
✅ Admin email sent successfully: <message-id>
📧 Sending user confirmation email with options: { from: 'noreply@yourdomain.com', to: 'test@example.com', subject: 'Thank you for contacting Mòjè' }
✅ User email sent successfully: <message-id>
```

## ❌ Common Issues & Solutions

**Issue: "Greeting never received"**

- Check SMTP_HOST is correct
- Try different ports (587, 465, 25)
- Check if your hosting provider blocks SMTP

**Issue: "Authentication failed"**

- Double-check SMTP_USER and SMTP_PASS
- Make sure email account exists in cPanel
- Try using full email address as username

**Issue: "Connection timeout"**

- Check if your hosting provider allows SMTP
- Try different SMTP_HOST formats
- Contact your hosting provider

## 🚀 Quick Test

Replace `yourdomain.com` with your actual domain in the env file and restart the server!
