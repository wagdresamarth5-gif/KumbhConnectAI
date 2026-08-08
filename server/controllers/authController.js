const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================
// GENERATE JWT TOKEN
// =====================================

const generateToken = (userId) => {
  return jwt.sign(
    {
      id: userId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

// =====================================
// SIGNUP
// =====================================

const signup = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
    } = req.body;

    // =====================================
    // REQUIRED FIELDS
    // =====================================

    if (
      !name ||
      !email ||
      !phone ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All fields are required",
      });
    }

    // =====================================
    // PASSWORD VALIDATION
    // =====================================

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 6 characters",
      });
    }

    // =====================================
    // ROLE VALIDATION
    // =====================================

    const selectedRole =
      role === "driver"
        ? "driver"
        : "user";

    // Admin account cannot be created
    // through public signup.

    // =====================================
    // CHECK EXISTING USER
    // =====================================

    const existingUser =
      await User.findOne({
        $or: [
          {
            email:
              email.toLowerCase(),
          },
          {
            phone,
          },
        ],
      });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          "User with this email or phone already exists",
      });
    }

    // =====================================
    // HASH PASSWORD
    // =====================================

    const hashedPassword =
      await bcrypt.hash(
        password,
        12
      );

    // =====================================
    // CREATE USER
    // =====================================

    const user =
      await User.create({
        name,

        email:
          email.toLowerCase(),

        phone,

        password:
          hashedPassword,

        role:
          selectedRole,
      });

    // =====================================
    // GENERATE TOKEN
    // =====================================

    const token =
      generateToken(
        user._id
      );

    // =====================================
    // RESPONSE
    // =====================================

    return res
      .status(201)
      .json({
        success: true,

        message:
          selectedRole ===
          "driver"
            ? "Driver account created successfully"
            : "Passenger account created successfully",

        token,

        user: {
          id: user._id,

          name:
            user.name,

          email:
            user.email,

          phone:
            user.phone,

          role:
            user.role,

          isVerified:
            user.isVerified,
        },
      });
  } catch (error) {
    console.error(
      "Signup Error:",
      error
    );

    return res
      .status(500)
      .json({
        success: false,

        message:
          "Server error",
      });
  }
};

// =====================================
// LOGIN
// =====================================

const login = async (
  req,
  res
) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (
      !email ||
      !password
    ) {
      return res
        .status(400)
        .json({
          success: false,

          message:
            "Email and password are required",
        });
    }

    const user =
      await User.findOne({
        email:
          email.toLowerCase(),
      });

    if (!user) {
      return res
        .status(401)
        .json({
          success: false,

          message:
            "Invalid email or password",
        });
    }

    const isPasswordCorrect =
      await bcrypt.compare(
        password,
        user.password
      );

    if (
      !isPasswordCorrect
    ) {
      return res
        .status(401)
        .json({
          success: false,

          message:
            "Invalid email or password",
        });
    }

    const token =
      generateToken(
        user._id
      );

    return res
      .status(200)
      .json({
        success: true,

        message:
          "Login successful",

        token,

        user: {
          id: user._id,

          name:
            user.name,

          email:
            user.email,

          phone:
            user.phone,

          role:
            user.role,

          isVerified:
            user.isVerified,
        },
      });
  } catch (error) {
    console.error(
      "Login Error:",
      error
    );

    return res
      .status(500)
      .json({
        success: false,

        message:
          "Server error",
      });
  }
};

// =====================================
// EXPORTS
// =====================================

module.exports = {
  signup,
  login,
};