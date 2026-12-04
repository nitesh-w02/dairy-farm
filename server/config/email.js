import nodemailer from "nodemailer";
import { otpEmail } from "../email/otpEmail.js";

export const sendOtpEmail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: "DairyDay <no-reply@app.com>",
    to: email,
    subject: "Your Verification OTP ",
    html: otpEmail(otp),
  });
};
