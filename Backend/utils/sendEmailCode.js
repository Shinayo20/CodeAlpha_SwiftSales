const crypto = require("crypto");
// const nodemailer = require("nodemailer");
// const config = require("../config/env");
const { codeEmail } = require("./emailTemplates");

// const mailer = nodemailer.createTransport({
//   service: "gmail",
//   auth: { user: config.email.emailUser, pass: config.email.emailPass },
// });

const mailer = {
  sendMail: async ({ to, subject, text, html }) => {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Orbit", email: process.env.EMAIL_USER },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });

    const data = await res.json();

    console.log("Brevo response:", res.status, data);

    if (!res.ok) {
      throw new Error(`Brevo error ${res.status}: ${JSON.stringify(data)}`);
    }
  },
};

const CODE_TTL_MS = 10 * 60 * 1000;

const hashCode = (code) =>
  crypto.createHash("sha256").update(String(code)).digest("hex");

const generateCode = (digits = 6) =>
  crypto.randomInt(10 ** (digits - 1), 10 ** digits).toString();

//saves a fresh hashed code on the user and emails the plain code
const sendVerificationCode = async (user) => {
  const code = generateCode(6);

  user.verifyToken = hashCode(code);
  user.verifyExpires = new Date(Date.now() + CODE_TTL_MS);
  user.attempts = 0;
  await user.save();

  await mailer.sendMail({
    from: `"SwiftSales" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: `Your activation code ${code}`,
    text: `Your activation code is ${code}. It expires in 10 minutes`,
    html: codeEmail(code, 10),
  });
};

module.exports = { hashCode, sendVerificationCode, CODE_TTL_MS };
