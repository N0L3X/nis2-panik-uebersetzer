import nodemailer from 'nodemailer';

// Strato SMTP Configuration
export const transporter = nodemailer.createTransport({
  host: "smtp.strato.de",
  port: 465,
  secure: true, // true for 465
  auth: {
    user: process.env.STRATO_EMAIL_USER, 
    pass: process.env.STRATO_EMAIL_PASS,
  },
});

export const FROM_DISP_NAME = "NIS2-Panik-Übersetzer";
export const FROM_EMAIL = process.env.STRATO_EMAIL_USER;

/**
 * Validates if email credentials are set
 */
export function isMailConfigured() {
  return !!(process.env.STRATO_EMAIL_USER && process.env.STRATO_EMAIL_PASS);
}
