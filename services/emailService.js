const fs = require("fs/promises");
const path = require("path");
const transporter = require("../config/mail");

async function sendVerificationEmail(email, token) {
  const verificationLink =
    `${(process.env.FRONTEND_URL || process.env.API_URL).replace(/\/$/, "")}/confirmar-email#token=${encodeURIComponent(token)}`;

  const templatePath = path.join(
    process.cwd(),
    "templates",
    "verificationEmail.html"
  );

  let html = await fs.readFile(templatePath, "utf-8");

  html = html.replaceAll("{{verificationLink}}", verificationLink);

  await transporter.sendMail({
    from: `"ICD Platform" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Confirmação de e-mail",
    html,
  });
}

async function sendPasswordResetEmail(email, code) {

  const templatePath = path.join(
    process.cwd(),
    "templates",
    "resetPasswordEmail.html"
  );

  let html = await fs.readFile(templatePath, "utf-8");

  html = html.replaceAll("{{resetCode}}", code);

  await transporter.sendMail({
    from: `"ICD Platform" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Recuperação de senha",
    html,
  });
}

async function issueVerificationEmail(user) {
  const authService = require("./authService");
  const token = authService.generateRandomToken();
  user.emailVerificationToken = token;
  user.emailVerificationExpires = authService.generateTokenExpiration();
  await user.save();

  try {
    await sendVerificationEmail(user.emailInstitucional, token);
  } catch (error) {
    // Libera uma nova tentativa sem invalidar um link mais recente.
    await user.constructor.updateOne(
      { _id: user._id, emailVerificationToken: token },
      { $unset: { emailVerificationToken: 1, emailVerificationExpires: 1 } },
    );
    throw error;
  }
}

module.exports = {
  issueVerificationEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
};
