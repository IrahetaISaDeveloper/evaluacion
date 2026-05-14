import nodemailer from "nodemailer";
import { config } from "../../config.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.email.user_email,
    pass: config.email.user_password,
  },
});

export const sendMail = async (to, subject, html) => {
  const mailOptions = {
    from: `"Instituto Técnico Ricaldone" <${config.email.user_email}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};
