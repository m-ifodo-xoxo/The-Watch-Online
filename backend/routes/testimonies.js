const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const adminOnly = require("../middleware/adminOnly");
const Testimony = require("../models/Testimony");

router.post("/", protect, async function (req, res) {
  try {
    const { title, content, category, submittedName } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, content and category are required",
      });
    }

    const testimony = new Testimony({
      title,
      content,
      category,
      submittedName: submittedName || "Anonymous",
      submittedBy: req.user.userId,
    });

    await testimony.save();

    res.status(201).json({
      success: true,
      message: "Testimony submitted and is awaiting approval",
    });
  } catch (error) {
    console.log("Submit testimony error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/", protect, async function (req, res) {
  try {
    const testimonies = await Testimony.find({ status: "approved" }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: testimonies.length,
      testimonies: testimonies,
    });
  } catch (error) {
    console.log("Get testimonies error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/all", protect, adminOnly, async function (req, res) {
  try {
    const testimonies = await Testimony.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: testimonies.length,
      testimonies: testimonies,
    });
  } catch (error) {
    console.log("Get all testimonies error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.patch("/:id/approve", protect, adminOnly, async function (req, res) {
  try {
    const testimony = await Testimony.findById(req.params.id);

    if (!testimony) {
      return res.status(404).json({
        success: false,
        message: "Testimony not found",
      });
    }

    testimony.status = "approved";
    await testimony.save();

    res.status(200).json({
      success: true,
      message: "Testimony approved",
    });
  } catch (error) {
    console.log("Approve testimony error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.delete("/:id", protect, adminOnly, async function (req, res) {
  try {
    const testimony = await Testimony.findByIdAndDelete(req.params.id);

    if (!testimony) {
      return res.status(404).json({
        success: false,
        message: "Testimony not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Testimony deleted",
    });
  } catch (error) {
    console.log("Delete testimony error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

module.exports = router;
