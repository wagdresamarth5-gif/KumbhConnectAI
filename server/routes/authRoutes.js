const express = require("express");

const router = express.Router();

const {
  signup,
  login,
} = require("../controllers/authController");

const {
  protect,
} = require("../middleware/authMiddleware");

// Signup
router.post("/signup", signup);

// Login
router.post("/login", login);

// Protected user profile
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});

module.exports = router;