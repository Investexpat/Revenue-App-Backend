const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

if (process.env.NODE_ENV !== "production") {
  transporter
    .verify()
    .then(() => console.log("Mail transporter ready"))
    .catch(err => console.warn("Mail transporter verify failed:", err.message));
}

async function sendOtpEmail({ to, otp }) {
  const appName = process.env.APP_NAME || "InvestExpert";

  const html = `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h2 style="color: #1463c9;">${appName}</h2>
      <p>You requested a password reset code.</p>
      <p style="font-size: 2rem; font-weight: bold; letter-spacing: 0.25em; text-align: center; margin: 24px 0;">
        ${otp}
      </p>
      <p>This code expires in 10 minutes.</p>
      <p>If you didn't request this, you can ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #eee;" />
      <p style="color: #888; font-size: 0.8rem;">${appName} &middot; Austria</p>
    </div>
  `;

  const text = `${appName}\n\nYour password reset code: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`;

  return transporter.sendMail({
    from: process.env.SMTP_FROM || `noreply@${process.env.SMTP_HOST || "localhost"}`,
    to,
    subject: `Your ${appName} password reset code`,
    text,
    html,
  });
}

async function sendNewUserEmail({ to, name, token }) {
  const appName = process.env.APP_NAME || "InvestExpert";
  const appUrl = process.env.APP_URL || "http://localhost:5173";
  const revealUrl = `${appUrl}/reveal-password?token=${token}`;

  const html = `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h2 style="color: #1463c9;">${appName}</h2>
      <p>Hi ${name},</p>
      <p>Your ${appName} account has been created. Use the button below to view your temporary password.</p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${revealUrl}"
           style="display: inline-block; padding: 14px 28px; background-color: #1463c9; color: #fff;
                  text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600;">
          View Your Password
        </a>
      </div>
      <p style="color: #888; font-size: 0.85rem;">This link expires in <strong>1 hour</strong> and can only be used once.</p>
      <p style="color: #888; font-size: 0.85rem;">If you didn't expect this email, you can ignore it.</p>
      <hr style="border: none; border-top: 1px solid #eee;" />
      <p style="color: #888; font-size: 0.8rem;">${appName} &middot; Austria</p>
    </div>
  `;

  const text = `Hi ${name},\n\nYour ${appName} account has been created.\n\nView your password here (expires in 1 hour, one-time use):\n${revealUrl}\n\nIf you didn't expect this email, you can ignore it.`;

  return transporter.sendMail({
    from: process.env.SMTP_FROM || `noreply@${process.env.SMTP_HOST || "localhost"}`,
    to,
    subject: `Welcome to ${appName} — Your account details`,
    text,
    html,
  });
}

module.exports = { sendOtpEmail, sendNewUserEmail };
