const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const adminOnly = require("../middleware/adminOnly");
const User = require("../models/User");

//get all members details
router.get("/members", protect, adminOnly, async function (req, res) {
  try {
    const users = await User.find().select("-password").sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: users.length,
      users: users,
    });
  } catch (error) {
    console.log("Get members error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

//get a member details

router.get("/members/:id", protect, adminOnly, async function (req, res) {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.status(200).json({
      success: true,
      user: user,
    });
  } catch (error) {
    console.log("Get member error:", error);
    res.status(500).json({
      success: false,
      message: "something went wrong",
    });
  }
});

//delete a members details

router.delete("/members/:id", protect, adminOnly, async function (req, res) {
  try {
    const userId = req.params.id;
    const deleteUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    console.log("Delete member error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

const Sermon = require("../models/Sermon");

router.get("/featured-sermons", protect, adminOnly, async function (req, res) {
  try {
    const sermons = await Sermon.find({ isPublished: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      sermons: sermons,
    });
  } catch (error) {
    console.log("Get featured sermons error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.patch(
  "/feature-sermon/:id",
  protect,
  adminOnly,
  async function (req, res) {
    try {
      const sermon = await Sermon.findById(req.params.id);

      if (!sermon) {
        return res.status(404).json({
          success: false,
          message: "Sermon not found",
        });
      }

      const featuredCount = await Sermon.countDocuments({ isFeatured: true });

      if (!sermon.isFeatured && featuredCount >= 5) {
        return res.status(400).json({
          success: false,
          message: "Maximum 5 featured sermons allowed. Remove one first.",
        });
      }

      sermon.isFeatured = !sermon.isFeatured;
      await sermon.save();

      res.status(200).json({
        success: true,
        message: sermon.isFeatured ? "Sermon featured" : "Sermon unfeatured",
        isFeatured: sermon.isFeatured,
      });
    } catch (error) {
      console.log("Feature sermon error:", error);
      res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  },
);

module.exports = router;
