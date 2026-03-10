
import nodemailer from "nodemailer";

const { UKR_NET_EMAIL, UKR_NET_PASSWORD, BASE_URL } = process.env;

const transporter = nodemailer.createTransport({
  host: "smtp.ukr.net",
  port: 465,
  secure: true,
  auth: {
    user: UKR_NET_EMAIL,
    pass: UKR_NET_PASSWORD,
  },
});

export const sendVerifyEmail = async (email, verificationToken) => {
  const verifyLink = `${BASE_URL}/api/auth/verify/${verificationToken}`;

  await transporter.sendMail({
    from: UKR_NET_EMAIL,
    to: email,
    subject: "Verify email",
    html: `
      <h2>Email verification</h2>
      <p>Click link to verify:</p>
      <a href="${verifyLink}">Verify email</a>
    `,
  });
};
