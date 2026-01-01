// const bcrypt = require("bcryptjs");
// const crypto = require("crypto");
// const { OAuth2Client } = require("google-auth-library");

// const generateToken = require("../utils/generateToken");
// const sendEmail = require("../utils/sendEmail");

// const {
//   getUserByEmail,
//   createUser,
//   updateUser,
// } = require("../models/auth.model");

// // Google OAuth Client
// const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// /* ============================================================
//    GOOGLE LOGIN (MOBILE)
// ============================================================ */
// exports.googleMobileLogin = async (req, res) => {
//   try {
//     const { idToken } = req.body;
//     if (!idToken) {
//       return res.status(400).json({ success: false, message: "ID Token required" });
//     }

//     const ticket = await googleClient.verifyIdToken({
//       idToken,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const { email, name, picture, sub: googleId } = ticket.getPayload();

//     let user = await getUserByEmail(email);

//     if (!user) {
//       user = await createUser({
//         name,
//         email,
//         avatar: picture,
//         googleId,
//         authProvider: "google",
//       });
//     } else {
//       await updateUser(user.userId, {
//         googleId,
//         authProvider: "google",
//         avatar: user.avatar || picture,
//         lastLogin: new Date().toISOString(),
//       });
//     }

//     const token = generateToken(user);

//     res.json({
//       success: true,
//       token,
//       data: {
//         id: user.userId,
//         name: user.name,
//         email: user.email,
//         avatar: user.avatar || null,
//       },
//     });
//   } catch (err) {
//     console.error("Google login error:", err);
//     res.status(401).json({ success: false, message: "Invalid Google token" });
//   }
// };

// /* ============================================================
//    REGISTER (LOCAL)
// ============================================================ */
// exports.register = async (req, res) => {
//   const { name, email, password } = req.body;

//   if (!name || !email || !password) {
//     return res.status(400).json({ message: "All fields required" });
//   }

//   const existing = await getUserByEmail(email);
//   if (existing) {
//     return res.status(400).json({ message: "Email already registered" });
//   }

//   const hashedPassword = await bcrypt.hash(password, 10);

//   const user = await createUser({
//     name,
//     email,
//     password: hashedPassword,
//     authProvider: "local",
//   });

//   const token = generateToken(user);

//   res.status(201).json({
//     success: true,
//     token,
//     data: {
//       id: user.userId,
//       name: user.name,
//       email: user.email,
//     },
//   });
// };

// /* ============================================================
//    LOGIN (LOCAL)
// ============================================================ */
// exports.login = async (req, res) => {
//   const { email, password } = req.body;

//   const user = await getUserByEmail(email);
//   if (!user || !user.password) {
//     return res.status(401).json({ message: "Invalid credentials" });
//   }

//   const match = await bcrypt.compare(password, user.password);
//   if (!match) {
//     return res.status(401).json({ message: "Invalid credentials" });
//   }

//   await updateUser(user.userId, {
//     lastLogin: new Date().toISOString(),
//   });

//   const token = generateToken(user);

//   res.json({
//     success: true,
//     token,
//     data: {
//       id: user.userId,
//       name: user.name,
//       email: user.email,
//       avatar: user.avatar || null,
//     },
//   });
// };

// /* ============================================================
//    GET CURRENT USER
// ============================================================ */
// exports.getMe = async (req, res) => {
//   const user = await getUserByEmail(req.user.email);
//   delete user.password;
//   res.json({ success: true, data: user });
// };

// /* ============================================================
//    UPDATE PROFILE
// ============================================================ */
// exports.updateProfile = async (req, res) => {
//   await updateUser(req.user.userId, req.body);
//   res.json({ success: true, message: "Profile updated" });
// };

// /* ============================================================
//    UPDATE PUSH TOKEN
// ============================================================ */
// exports.updatePushToken = async (req, res) => {
//   await updateUser(req.user.userId, { pushToken: req.body.pushToken });
//   res.json({ success: true });
// };

// /* ============================================================
//    FORGOT PASSWORD
// ============================================================ */
// exports.forgotPassword = async (req, res) => {
//   const { email } = req.body;
//   const user = await getUserByEmail(email);

//   if (!user) {
//     return res.json({ success: true });
//   }

//   const resetToken = crypto.randomBytes(32).toString("hex");

//   await updateUser(user.userId, {
//     resetToken,
//     resetTokenExpiry: Date.now() + 10 * 60 * 1000,
//   });

//   const resetUrl = `sensoplantcare://auth/resetpassword?token=${resetToken}&email=${encodeURIComponent(email)}`;

//   await sendEmail({
//     to: email,
//     subject: "Password Reset",
//     html: `<a href="${resetUrl}">Reset Password</a>`,
//   });

//   res.json({ success: true });
// };

// /* ============================================================
//    RESET PASSWORD
// ============================================================ */
// exports.resetPassword = async (req, res) => {
//   const { email, resetToken, newPassword } = req.body;

//   const user = await getUserByEmail(email);
//   if (!user || user.resetToken !== resetToken || user.resetTokenExpiry < Date.now()) {
//     return res.status(400).json({ message: "Invalid or expired token" });
//   }

//   const hashed = await bcrypt.hash(newPassword, 10);

//   await updateUser(user.userId, {
//     password: hashed,
//     resetToken: null,
//     resetTokenExpiry: null,
//   });

//   res.json({ success: true, message: "Password reset successful" });
// };

// /* ============================================================
//    LOGOUT
// ============================================================ */
// exports.logout = async (_req, res) => {
//   res.json({ success: true });
// };

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getUserByEmail, createUser } = require("../models/auth.model");

const generateToken = (user) =>
  jwt.sign(
    { userId: user.userId, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  exports.register = async (req, res) => {
    try {
      const { name, email, password } = req.body;
  
      if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields required" });
      }
  
      const existing = await getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
  
      const hashedPassword = await bcrypt.hash(password, 10);
  
      const user = await createUser({
        name,
        email,
        password: hashedPassword,
        authProvider: "local",
      });
  
      const token = generateToken(user);
  
      res.status(201).json({
        success: true,
        token,
        data: {
          id: user.userId,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      console.error("REGISTER ERROR:", error);
  
      res.status(500).json({
        message: "Internal Server Error",
        error: error.message, // TEMPORARY (remove in prod)
      });
    }
  };
  

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await getUserByEmail(email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  res.json({ token: generateToken(user) });
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};
