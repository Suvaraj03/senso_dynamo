// const express = require("express");
// const router = express.Router();

// const {
//   register,
//   login,
//   googleMobileLogin,
//   getMe,
//   updateProfile,
//   updatePushToken,
//   forgotPassword,
//   resetPassword,
//   logout,
// } = require("../controllers/auth.controller"); 

// const { verifyToken } = require("../middleware/auth.middleware");

// router.post("/register", register);
// router.post("/login", login);
// router.post("/google/mobile-login", googleMobileLogin);

// router.get("/me", verifyToken, getMe);
// router.put("/profile", verifyToken, updateProfile);
// router.put("/push-token", verifyToken, updatePushToken);
// router.post("/logout", verifyToken, logout);

// router.post("/forgot-password", forgotPassword);
// router.post("/reset-password", resetPassword);

// module.exports = router;

const express = require("express");
const router = express.Router();

const {
  register,
  login,
  googleMobileLogin,
  getMe,
  updateProfile,
  updatePushToken,
  forgotPassword,
  resetPassword,
  logout,
} = require("../controllers/auth.controller");

const { verifyToken } = require("../middleware/auth.middleware");

// ✅ USE REAL FUNCTIONS — NOT authController
router.post("/register", register);
router.post("/login", login);
router.post("/google/mobile-login", googleMobileLogin);

router.get("/me", verifyToken, getMe);
router.put("/profile", verifyToken, updateProfile);
router.put("/push-token", verifyToken, updatePushToken);
router.post("/logout", verifyToken, logout);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;

