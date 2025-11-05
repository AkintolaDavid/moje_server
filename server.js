const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Create nodemailer transporter
const createTransporter = () => {
  // For testing, use Gmail SMTP or test mode
  if (process.env.NODE_ENV === "development") {
    console.log("📧 Using test mode - emails will be logged to console");
    return {
      sendMail: async (options) => {
        console.log("📧 EMAIL WOULD BE SENT:");
        console.log("To:", options.to);
        console.log("From:", options.from);
        console.log("Subject:", options.subject);
        console.log("Content:", options.html);
        console.log("---");
        return { messageId: "test-" + Date.now() };
      },
    };
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

// Email templates
const getContactEmailTemplate = (data) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Contact Form Submission - Mòjè</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: white; max-width: 650px; margin: 0 auto; padding: 0; background: #003366;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #003366 0%, #003366 100%); padding: 40px 30px; text-align: center; border-radius: 15px 15px 0 0; box-shadow: 0 8px 25px rgba(0,51,102,0.3);">
        <div style="background: #FFD85C; width: 60px; height: 60px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(255,216,92,0.4);">
          <span style="font-size: 24px; color: white; font-weight: bold;">📧</span>
        </div>
        <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">New Contact Form Submission</h1>
        <p style="color: #FFD85C; margin: 15px 0 0 0; font-size: 18px; font-weight: 500;">Mòjè Platform</p>
      </div>
      
      <!-- Main Content -->
      <div style="background: rgba(255,255,255,0.1); padding: 35px; border-radius: 0 0 15px 15px; box-shadow: 0 8px 25px rgba(0,0,0,0.3); backdrop-filter: blur(10px);">
        <div style="background: linear-gradient(135deg, #003366 0%, #003366 100%); color: white; padding: 25px; border-radius: 12px; margin-bottom: 25px; box-shadow: 0 4px 15px rgba(0,51,102,0.2);">
          <h2 style="margin: 0 0 15px 0; font-size: 24px; font-weight: 600;">📋 Contact Details</h2>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
            <div style="display: flex; align-items: center; margin: 12px 0; padding: 8px 0;">
              <span style="background: #FFD85C; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-right: 15px; min-width: 60px; text-align: center;">NAME</span>
              <span style="font-size: 16px; font-weight: 500;">${
                data.name
              }</span>
            </div>
            <div style="display: flex; align-items: center; margin: 12px 0; padding: 8px 0;">
              <span style="background: #FFD85C; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-right: 15px; min-width: 60px; text-align: center;">EMAIL</span>
              <span style="font-size: 16px; font-weight: 500;">${
                data.email
              }</span>
            </div>
            <div style="display: flex; align-items: center; margin: 12px 0; padding: 8px 0;">
              <span style="background: #FFD85C; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-right: 15px; min-width: 60px; text-align: center;">SUBJECT</span>
              <span style="font-size: 16px; font-weight: 500;">${
                data.subject || "No subject provided"
              }</span>
            </div>
          </div>
        </div>
        
        <!-- Message Section -->
        <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; border-left: 5px solid #FFD85C; margin: 20px 0;">
          <h3 style="color: white; margin: 0 0 15px 0; font-size: 20px; font-weight: 600;">💬 Customer Message</h3>
          <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e9ecef; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <p style="margin: 0; font-size: 16px; line-height: 1.7; color: #e9ecef; font-style: italic;">${data.message.replace(
              /\n/g,
              "<br>"
            )}</p>
          </div>
        </div>
        
        <!-- Action Required -->
        <div style="background: linear-gradient(135deg, #FFD85C 0%, #FFD85C 100%); padding: 20px; border-radius: 12px; text-align: center; margin: 25px 0; box-shadow: 0 4px 15px rgba(255,216,92,0.3);">
          <h3 style="color: white; margin: 0 0 10px 0; font-size: 18px; font-weight: 600;">⚡ Action Required</h3>
          <p style="color: white; margin: 0; font-size: 16px; font-weight: 500;">Please respond to the customer at: <strong>${
            data.email
          }</strong></p>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="text-align: center; margin-top: 20px; color: #e9ecef; font-size: 14px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
        <p style="margin: 5px 0; color: white; font-weight: 600;">📧 This message was sent from the Mòjè website contact form</p>
        <p style="margin: 5px 0; color: #e9ecef;">Received at: <strong>${new Date().toLocaleString()}</strong></p>
        <p style="margin: 5px 0; font-size: 12px; color: #adb5bd;">© 2024 Mòjè Platform. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

const getNewsletterEmailTemplate = (email) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Newsletter Subscription - Mòjè</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: white; max-width: 650px; margin: 0 auto; padding: 0; background: #003366;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #003366 0%, #003366 100%); padding: 40px 30px; text-align: center; border-radius: 15px 15px 0 0; box-shadow: 0 8px 25px rgba(0,51,102,0.3);">
        <div style="background: #FFD85C; width: 60px; height: 60px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(255,216,92,0.4);">
          <span style="font-size: 24px; color: white; font-weight: bold;">📬</span>
        </div>
        <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">New Newsletter Subscription</h1>
        <p style="color: #FFD85C; margin: 15px 0 0 0; font-size: 18px; font-weight: 500;">Mòjè Platform</p>
      </div>
      
      <!-- Main Content -->
      <div style="background: rgba(255,255,255,0.1); padding: 35px; border-radius: 0 0 15px 15px; box-shadow: 0 8px 25px rgba(0,0,0,0.3); backdrop-filter: blur(10px);">
        <div style="background: linear-gradient(135deg, #003366 0%, #003366 100%); color: white; padding: 25px; border-radius: 12px; margin-bottom: 25px; box-shadow: 0 4px 15px rgba(0,51,102,0.2);">
          <h2 style="margin: 0 0 15px 0; font-size: 24px; font-weight: 600;">📊 Subscription Details</h2>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
            <div style="display: flex; align-items: center; margin: 12px 0; padding: 8px 0;">
              <span style="background: #FFD85C; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-right: 15px; min-width: 60px; text-align: center;">EMAIL</span>
              <span style="font-size: 16px; font-weight: 500;">${email}</span>
            </div>
            <div style="display: flex; align-items: center; margin: 12px 0; padding: 8px 0;">
              <span style="background: #FFD85C; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-right: 15px; min-width: 60px; text-align: center;">TIME</span>
              <span style="font-size: 16px; font-weight: 500;">${new Date().toLocaleString()}</span>
            </div>
            <div style="display: flex; align-items: center; margin: 12px 0; padding: 8px 0;">
              <span style="background: #FFD85C; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-right: 15px; min-width: 60px; text-align: center;">STATUS</span>
              <span style="font-size: 16px; font-weight: 500; color: #28a745;">✅ Active</span>
            </div>
          </div>
        </div>
        
        <!-- Success Message -->
        <div style="background: linear-gradient(135deg, #FFD85C 0%, #FFD85C 100%); padding: 25px; border-radius: 12px; text-align: center; margin: 25px 0; box-shadow: 0 4px 15px rgba(255,216,92,0.3);">
          <div style="background: #003366; color: white; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 20px; font-weight: 600;">🎉 New Subscriber Added!</h3>
            <p style="margin: 0; font-size: 16px; font-weight: 500;">Another person joined the Mòjè waitlist</p>
          </div>
          <p style="color: white; margin: 0; font-size: 16px; font-weight: 600;">User will receive welcome email confirmation</p>
        </div>
        
        <!-- Stats Section -->
        <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; border-left: 5px solid #003366; margin: 20px 0;">
          <h3 style="color: white; margin: 0 0 15px 0; font-size: 20px; font-weight: 600;">📈 Growth Tracking</h3>
          <div style="display: flex; justify-content: space-around; text-align: center;">
            <div style="flex: 1; padding: 15px; background: white; margin: 0 5px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
              <div style="color: white; font-size: 24px; font-weight: bold;">+1</div>
              <div style="color: #e9ecef; font-size: 14px; margin-top: 5px;">New Subscriber</div>
            </div>
            <div style="flex: 1; padding: 15px; background: white; margin: 0 5px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
              <div style="color: #FFD85C; font-size: 24px; font-weight: bold;">📧</div>
              <div style="color: #e9ecef; font-size: 14px; margin-top: 5px;">Email Sent</div>
            </div>
            <div style="flex: 1; padding: 15px; background: white; margin: 0 5px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
              <div style="color: #28a745; font-size: 24px; font-weight: bold;">✓</div>
              <div style="color: #e9ecef; font-size: 14px; margin-top: 5px;">Confirmed</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="text-align: center; margin-top: 20px; color: #e9ecef; font-size: 14px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
        <p style="margin: 5px 0; color: white; font-weight: 600;">📬 This subscription was made through the Mòjè newsletter signup</p>
        <p style="margin: 5px 0; color: #e9ecef;">Received at: <strong>${new Date().toLocaleString()}</strong></p>
        <p style="margin: 5px 0; font-size: 12px; color: #adb5bd;">© 2024 Mòjè Platform. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

const getWelcomeEmailTemplate = (email) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Mòjè - You're on the waitlist! 🎉</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: white; max-width: 650px; margin: 0 auto; padding: 0; background: #003366;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #003366 0%, #003366 100%); padding: 40px 30px; text-align: center; border-radius: 15px 15px 0 0; box-shadow: 0 8px 25px rgba(0,51,102,0.3);">
        <div style="background: #FFD85C; width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(255,216,92,0.4);">
          <span style="font-size: 32px; color: white; font-weight: bold;">🎉</span>
        </div>
        <h1 style="color: white; margin: 0; font-size: 36px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">Welcome to Mòjè!</h1>
        <p style="color: #FFD85C; margin: 15px 0 0 0; font-size: 20px; font-weight: 500;">Thank you for joining our waitlist</p>
      </div>
      
      <!-- Main Content -->
      <div style="background: rgba(255,255,255,0.1); padding: 35px; border-radius: 0 0 15px 15px; box-shadow: 0 8px 25px rgba(0,0,0,0.3); backdrop-filter: blur(10px);">
        <div style="background: linear-gradient(135deg, #FFD85C 0%, #FFD85C 100%); padding: 25px; border-radius: 12px; text-align: center; margin-bottom: 25px; box-shadow: 0 4px 15px rgba(255,216,92,0.3);">
          <h2 style="color: white; margin: 0 0 10px 0; font-size: 24px; font-weight: 600;">You're now part of the Mòjè family!</h2>
          <p style="color: white; margin: 0; font-size: 16px; font-weight: 500;">We're excited to have you on board. Here's what happens next:</p>
        </div>
        
        <!-- Steps Section -->
        <div style="margin: 25px 0;">
          <div style="display: flex; align-items: center; margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <div style="width: 40px; height: 40px; background: #003366; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 20px; color: white; font-weight: bold; font-size: 18px;">1</div>
            <div>
              <h3 style="color: white; margin: 0 0 5px 0; font-size: 18px; font-weight: 600;">Launch Notifications</h3>
              <p style="margin: 0; color: #e9ecef; font-size: 16px;">We'll notify you when Mòjè launches in your area</p>
            </div>
          </div>
          <div style="display: flex; align-items: center; margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <div style="width: 40px; height: 40px; background: #003366; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 20px; color: white; font-weight: bold; font-size: 18px;">2</div>
            <div>
              <h3 style="color: white; margin: 0 0 5px 0; font-size: 18px; font-weight: 600;">Exclusive Offers</h3>
              <p style="margin: 0; color: #e9ecef; font-size: 16px;">Get exclusive early-bird discounts and special offers</p>
            </div>
          </div>
          <div style="display: flex; align-items: center; margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <div style="width: 40px; height: 40px; background: #003366; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 20px; color: white; font-weight: bold; font-size: 18px;">3</div>
            <div>
              <h3 style="color: white; margin: 0 0 5px 0; font-size: 18px; font-weight: 600;">Community Access</h3>
              <p style="margin: 0; color: #e9ecef; font-size: 16px;">Access to our community and appliance care tips</p>
            </div>
          </div>
        </div>
        
        <!-- What is Mòjè Section -->
        <div style="background: linear-gradient(135deg, #003366 0%, #003366 100%); padding: 25px; border-radius: 12px; margin: 25px 0; box-shadow: 0 4px 15px rgba(0,51,102,0.2);">
          <h3 style="color: white; margin: 0 0 15px 0; font-size: 22px; font-weight: 600;">💡 What is Mòjè?</h3>
          <p style="color: white; margin: 0; font-size: 16px; line-height: 1.6;">Mòjè is Nigeria's smartest credit platform for household appliances. Get the appliances you need today with flexible payment plans that work for your budget.</p>
        </div>
        
        <!-- Support Section -->
        <div style="background: #FFD85C; padding: 20px; border-radius: 12px; text-align: center; margin: 25px 0; box-shadow: 0 4px 15px rgba(255,216,92,0.3);">
          <h3 style="color: white; margin: 0 0 10px 0; font-size: 18px; font-weight: 600;">❓ Need Help?</h3>
          <p style="color: white; margin: 0; font-size: 16px; font-weight: 500;">Questions? Reply to this email and we'll get back to you within 24 hours.</p>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="text-align: center; margin-top: 20px; color: #e9ecef; font-size: 14px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
        <p style="margin: 5px 0; color: white; font-weight: 600;">🎉 Welcome to the Mòjè family!</p>
        <p style="margin: 5px 0; color: #e9ecef;">This email was sent to ${email} because you subscribed to our newsletter.</p>
        <p style="margin: 5px 0; font-size: 12px; color: #adb5bd;">© 2024 Mòjè Platform. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

// Contact form endpoint
app.post("/api/contact", async (req, res) => {
  console.log("🔍 CONTACT FORM DEBUG:");
  console.log("📥 Request body:", req.body);
  console.log("🌐 Environment variables:");
  console.log("  - SMTP_HOST:", process.env.SMTP_HOST);
  console.log("  - SMTP_PORT:", process.env.SMTP_PORT);
  console.log("  - SMTP_USER:", process.env.SMTP_USER);
  console.log(
    "  - SMTP_PASS:",
    process.env.SMTP_PASS ? "***SET***" : "NOT SET"
  );
  console.log("  - NODE_ENV:", process.env.NODE_ENV);

  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      console.log("❌ Validation failed - missing required fields");
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("❌ Validation failed - invalid email format");
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    console.log("✅ Validation passed, creating transporter...");
    const transporter = createTransporter();
    console.log("📧 Transporter created:", typeof transporter);

    // Send email to admin
    const adminMailOptions = {
      from: `"Mòjè Contact Form" <${
        process.env.FROM_EMAIL || process.env.SMTP_USER
      }>`,
      to: "support@getmoje.com,akintoladavid66@gmail.com",
      subject: `New Contact Form Submission from ${name}`,
      html: getContactEmailTemplate({ name, email, subject, message }),
      text: `New Contact Form Submission\n\nName: ${name}\nEmail: ${email}\nSubject: ${
        subject || "No subject"
      }\nMessage: ${message}`,
      headers: {
        "X-Mailer": "Mòjè Platform",
        "X-Priority": "3",
        "X-MSMail-Priority": "Normal",
        Importance: "Normal",
        "Reply-To": email,
      },
    };

    console.log("📧 Sending admin email with options:", {
      from: adminMailOptions.from,
      to: adminMailOptions.to,
      subject: adminMailOptions.subject,
    });

    const adminResult = await transporter.sendMail(adminMailOptions);
    console.log("✅ Admin email sent successfully:", adminResult.messageId);

    // Send confirmation email to user
    const userMailOptions = {
      from: `"Mòjè Team" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to: email,
      subject: "Thank you for contacting Mòjè",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: white;">Thank you for contacting us!</h2>
          <p>Hi ${name},</p>
          <p>We've received your message and will get back to you within 24 hours.</p>
          <p>Best regards,<br>The Mòjè Team</p>
        </div>
      `,
      text: `Thank you for contacting Mòjè!\n\nHi ${name},\n\nWe've received your message and will get back to you within 24 hours.\n\nBest regards,\nThe Mòjè Team`,
    };

    console.log("📧 Sending user confirmation email with options:", {
      from: userMailOptions.from,
      to: userMailOptions.to,
      subject: userMailOptions.subject,
    });

    const userResult = await transporter.sendMail(userMailOptions);
    console.log("✅ User email sent successfully:", userResult.messageId);

    res.json({
      success: true,
      message: "Message sent successfully! We'll get back to you soon.",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again later.",
    });
  }
});

// Newsletter subscription endpoint
app.post("/api/newsletter", async (req, res) => {
  console.log("🔍 NEWSLETTER SUBSCRIPTION DEBUG:");
  console.log("📥 Request body:", req.body);
  console.log("🌐 Environment variables:");
  console.log("  - SMTP_HOST:", process.env.SMTP_HOST);
  console.log("  - SMTP_PORT:", process.env.SMTP_PORT);
  console.log("  - SMTP_USER:", process.env.SMTP_USER);
  console.log(
    "  - SMTP_PASS:",
    process.env.SMTP_PASS ? "***SET***" : "NOT SET"
  );
  console.log("  - NODE_ENV:", process.env.NODE_ENV);

  try {
    const { email } = req.body;

    // Validation
    if (!email) {
      console.log("❌ Validation failed - email is required");
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("❌ Validation failed - invalid email format");
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    console.log("✅ Validation passed, creating transporter...");
    const transporter = createTransporter();
    console.log("📧 Transporter created:", typeof transporter);

    // Send notification to admin
    const adminMailOptions = {
      from: `"Mòjè Newsletter" <${
        process.env.FROM_EMAIL || process.env.SMTP_USER
      }>`,
      to: "support@getmoje.com,akintoladavid66@gmail.com",
      subject: "New Newsletter Subscription",
      html: getNewsletterEmailTemplate(email),
      text: `New Newsletter Subscription\n\nEmail: ${email}\nSubscribed at: ${new Date().toLocaleString()}`,
      headers: {
        "X-Mailer": "Mòjè Platform",
        "X-Priority": "3",
        "X-MSMail-Priority": "Normal",
        Importance: "Normal",
        "List-Unsubscribe": "<mailto:unsubscribe@getmoje.com>",
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    };

    console.log("📧 Sending admin notification email with options:", {
      from: adminMailOptions.from,
      to: adminMailOptions.to,
      subject: adminMailOptions.subject,
    });

    const adminResult = await transporter.sendMail(adminMailOptions);
    console.log(
      "✅ Admin notification email sent successfully:",
      adminResult.messageId
    );

    // Send welcome email to subscriber
    const welcomeMailOptions = {
      from: `"Mòjè Team" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to: email,
      subject: "Welcome to Mòjè - You're on the waitlist! 🎉",
      html: getWelcomeEmailTemplate(email),
      text: `Welcome to Mòjè! 🎉\n\nThank you for joining our waitlist. We'll notify you when Mòjè launches and you'll get exclusive early-bird benefits.\n\nBest regards,\nThe Mòjè Team`,
    };

    console.log("📧 Sending welcome email to subscriber with options:", {
      from: welcomeMailOptions.from,
      to: welcomeMailOptions.to,
      subject: welcomeMailOptions.subject,
    });

    const welcomeResult = await transporter.sendMail(welcomeMailOptions);
    console.log("✅ Welcome email sent successfully:", welcomeResult.messageId);

    res.json({
      success: true,
      message: "Successfully subscribed to our newsletter!",
    });
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to subscribe. Please try again later.",
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Email server is running",
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Email server running on port ${PORT}`);
  console.log(`📧 SMTP Host: ${process.env.SMTP_HOST || "Not configured"}`);
  console.log(
    `🌐 Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:5173"}`
  );
});
