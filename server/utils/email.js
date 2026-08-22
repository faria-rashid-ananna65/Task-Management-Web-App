import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL || 'TaskFlow <noreply@taskflow.com>',
      to,
      subject,
      html,
    });
    console.log(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email send failed:', error.message);
    throw error;
  }
};

export const sendOTPEmail = async (email, otp) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f7; margin: 0; padding: 40px 0; }
        .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: #4f46e5; padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 24px; }
        .body { padding: 30px; text-align: center; }
        .otp { font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #4f46e5; background: #f0f0ff; padding: 16px 24px; border-radius: 8px; display: inline-block; margin: 20px 0; }
        .footer { padding: 20px 30px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>TaskFlow</h1>
        </div>
        <div class="body">
          <h2>Email Verification</h2>
          <p>Use the following OTP to verify your email address:</p>
          <div class="otp">${otp}</div>
          <p>This code expires in <strong>10 minutes</strong>.</p>
          <p style="color:#999; font-size:12px;">If you didn't request this, please ignore this email.</p>
        </div>
        <div class="footer">
          TaskFlow &copy; ${new Date().getFullYear()} All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: 'TaskFlow - Verify Your Email',
    html,
  });
};
