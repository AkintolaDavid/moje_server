# Moje Email Server

A simple Node.js/Express server for handling contact forms and newsletter subscriptions for the Moje website.

## Features

- Contact form email handling
- Newsletter subscription management
- Email templates with HTML formatting
- Rate limiting for security
- CORS support for frontend integration
- SMTP configuration for cPanel email systems

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Environment Configuration

1. Copy the example environment file:

```bash
cp env.example .env
```

2. Update the `.env` file with your cPanel email settings:

```env
# Email Configuration (cPanel SMTP settings)
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@yourdomain.com
SMTP_PASS=your-email-password

# Server Configuration
PORT=5000
NODE_ENV=production

# CORS Configuration
FRONTEND_URL=https://yourdomain.com

# Email Templates
ADMIN_EMAIL=admin@yourdomain.com
FROM_EMAIL=noreply@yourdomain.com
```

### 3. cPanel Email Setup

To use with cPanel email:

1. **Create an email account** in your cPanel:

   - Go to Email Accounts
   - Create a new email (e.g., `noreply@yourdomain.com`)
   - Set a strong password

2. **Get SMTP settings** from cPanel:

   - SMTP Host: Usually `mail.yourdomain.com`
   - Port: Usually `587` (for TLS) or `465` (for SSL)
   - Username: Your full email address
   - Password: Your email password

3. **Test the connection** by sending a test email

### 4. Running the Server

#### Development Mode

```bash
npm run dev
```

#### Production Mode

```bash
npm start
```

The server will run on `http://localhost:5000` by default.

### 5. Frontend Configuration

Update your frontend `.env` file to point to the email server:

```env
VITE_BASE_URL=http://localhost:5000
```

For production, use your domain:

```env
VITE_BASE_URL=https://yourdomain.com:5000
```

## API Endpoints

### Contact Form

- **POST** `/api/contact`
- **Body**: `{ name, email, subject, message }`
- **Response**: Success/error message

### Newsletter Subscription

- **POST** `/api/newsletter`
- **Body**: `{ email }`
- **Response**: Success/error message

### Health Check

- **GET** `/api/health`
- **Response**: Server status

## Email Templates

The server sends three types of emails:

1. **Contact Form**: Admin notification + user confirmation
2. **Newsletter**: Admin notification + welcome email to subscriber
3. **Welcome Email**: Branded welcome message for new subscribers

## Security Features

- Rate limiting (10 requests per 15 minutes per IP)
- Input validation
- CORS protection
- Helmet security headers
- Email validation

## Deployment

### Using cPanel

1. Upload the server files to your cPanel hosting
2. Install Node.js dependencies via cPanel Terminal
3. Set up environment variables
4. Configure your domain to point to the server
5. Set up SSL certificate for HTTPS

### Using PM2 (Recommended for VPS)

```bash
# Install PM2 globally
npm install -g pm2

# Start the server with PM2
pm2 start server.js --name "moje-email-server"

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

## Troubleshooting

### Common Issues

1. **SMTP Authentication Failed**

   - Check your email credentials
   - Verify SMTP settings in cPanel
   - Ensure the email account exists

2. **CORS Errors**

   - Update `FRONTEND_URL` in your `.env` file
   - Check that your frontend domain is correct

3. **Rate Limiting**
   - The server limits 10 requests per 15 minutes per IP
   - This prevents spam and abuse

### Testing Email Functionality

You can test the email server using curl:

```bash
# Test contact form
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","message":"Test message"}'

# Test newsletter
curl -X POST http://localhost:5000/api/newsletter \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

## Support

For issues or questions, check the server logs and ensure all environment variables are correctly set.
