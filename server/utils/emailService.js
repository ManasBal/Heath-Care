'use strict';

const nodemailer = require('nodemailer');
const logger = require('./logger');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
    tls: { rejectUnauthorized: false },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Email sending failed:', error);
    throw new Error(`Email could not be sent: ${error.message}`);
  }
};

const sendVerificationEmail = async (user, verificationToken) => {
  const verificationURL = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Smart Healthcare Hub - Verify Your Email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 10px;">
        <div style="background: linear-gradient(135deg, #0ea5e9, #22d3ee); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Smart Healthcare Hub</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0;">Your Health, Our Priority</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1e293b;">Hello, ${user.name}!</h2>
          <p style="color: #64748b;">Thank you for registering with Smart Healthcare Hub. Please verify your email address to activate your account.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationURL}" style="background: linear-gradient(135deg, #0ea5e9, #22d3ee); color: white; padding: 15px 35px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="color: #94a3b8; font-size: 12px; text-align: center;">Smart Healthcare Hub | Solving Healthcare Accessibility</p>
        </div>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetURL = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Smart Healthcare Hub - Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 10px;">
        <div style="background: linear-gradient(135deg, #0ea5e9, #22d3ee); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Password Reset</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1e293b;">Hello, ${user.name}!</h2>
          <p style="color: #64748b;">You requested a password reset. Click below to set a new password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetURL}" style="background: #ef4444; color: white; padding: 15px 35px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
              Reset Password
            </a>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">This link expires in 10 minutes. If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    `,
  });
};

const sendAppointmentConfirmation = async (user, appointment) => {
  await sendEmail({
    to: user.email,
    subject: 'Smart Healthcare Hub - Appointment Confirmed',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 10px;">
        <div style="background: linear-gradient(135deg, #10b981, #34d399); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">Appointment Confirmed ✓</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1e293b;">Hello, ${user.name}!</h2>
          <p style="color: #64748b;">Your appointment has been confirmed.</p>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="margin: 5px 0; color: #1e293b;"><strong>Appointment ID:</strong> ${appointment._id}</p>
            <p style="margin: 5px 0; color: #1e293b;"><strong>Doctor:</strong> ${appointment.doctor?.name || 'TBD'}</p>
            <p style="margin: 5px 0; color: #1e293b;"><strong>Date:</strong> ${new Date(appointment.appointmentDate).toDateString()}</p>
            <p style="margin: 5px 0; color: #1e293b;"><strong>Time:</strong> ${appointment.timeSlot}</p>
            <p style="margin: 5px 0; color: #1e293b;"><strong>Status:</strong> Confirmed</p>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">Please arrive 15 minutes early. Bring your ID and any previous medical records.</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail, sendAppointmentConfirmation };
