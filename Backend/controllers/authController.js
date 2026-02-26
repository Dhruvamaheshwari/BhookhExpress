/** @format */

const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      address, // Common fields + User Address
      restaurantName,
      restaurantAddress,
      description,
      isVeg, // Restaurant Owner fields
    } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please fill all required fields" });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    let userRole = "user";

    // Check if registering as Restaurant Owner (Admin)
    if (role === "admin") {
      // Validate Admin Secret
      const secret = process.env.ADMIN_SECRET || "desi_dhaba_admin_secret_2026"; // Fallback if env not set
      if (req.body.adminSecret !== secret) {
        return res.status(403).json({
          success: false,
          message: "Invalid Admin Secret Key. You cannot register as an owner.",
        });
      }

      // Validate Restaurant Details
      if (!restaurantName || !restaurantAddress) {
        return res.status(400).json({
          success: false,
          message:
            "Restaurant Name and Address are required for restaurant owners",
        });
      }
      userRole = "admin";
    }

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      address: address || "",
    });

    try {
      // If Admin/Restaurant Owner -> Create Restaurant Entry
      if (user && userRole === "admin") {
        await Restaurant.create({
          ownerId: user._id,
          name: restaurantName,
          address: restaurantAddress,
          description: description || "",
          isVeg: isVeg || false,
          isActive: true, // Ensure new restaurant is active by default
        });
      }
    } catch (restError) {
      // If restaurant creation fails, delete the user to avoid phantom admins
      await User.findByIdAndDelete(user._id);
      throw new Error(
        "Failed to create restaurant profile: " + restError.message,
      );
    }

    if (user) {
      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid user data" });
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide email and password" });
    }

    // Check for user
    const user = await User.findOne({ email }).select("+password");

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
};
