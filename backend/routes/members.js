const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const User = require("../models/User");

router.get("/dashboard", protect, async function (req, res) {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user: user,
    });
  } catch (error) {
    console.log("Dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.put("/profile", protect, async function (req, res) {
  try {
    const allowedFields = [
      "fullName",
      "email",
      "phone",
      "address",
      "branch",
      "cell",
      "position",
    ];
    const updates = {};

    allowedFields.forEach(function (field) {
      if (typeof req.body[field] === "string") {
        updates[field] = req.body[field].trim();
      }
    });

    const user = await User.findByIdAndUpdate(req.user.userId, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: user,
    });
  } catch (error) {
    console.log("Profile update error:", error);
    res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "That email is already in use"
          : "Could not update profile",
    });
  }
});

module.exports = router;
