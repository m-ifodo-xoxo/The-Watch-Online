const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const adminOnly = require("../middleware/adminOnly");
const Suggestion = require("../models/Suggestion");
const FAQ = require("../models/FAQ");

router.post("/", protect, async function (req, res) {
  try {
    const { content, submittedName } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Suggestion content is required",
      });
    }

    const suggestion = new Suggestion({
      content,
      submittedName: submittedName || "Anonymous",
      submittedBy: req.user.userId,
    });

    await suggestion.save();

    res.status(201).json({
      success: true,
      message: "Suggestion submitted successfully",
    });
  } catch (error) {
    console.log("Submit suggestion error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/", protect, adminOnly, async function (req, res) {
  try {
    const suggestions = await Suggestion.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: suggestions.length,
      suggestions: suggestions,
    });
  } catch (error) {
    console.log("Get suggestions error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.patch("/:id/read", protect, adminOnly, async function (req, res) {
  try {
    const suggestion = await Suggestion.findById(req.params.id);

    if (!suggestion) {
      return res.status(404).json({
        success: false,
        message: "Suggestion not found",
      });
    }

    suggestion.status = "read";
    await suggestion.save();

    res.status(200).json({
      success: true,
      message: "Suggestion marked as read",
    });
  } catch (error) {
    console.log("Mark read error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.delete("/:id", protect, adminOnly, async function (req, res) {
  try {
    const suggestion = await Suggestion.findByIdAndDelete(req.params.id);

    if (!suggestion) {
      return res.status(404).json({
        success: false,
        message: "Suggestion not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Suggestion deleted",
    });
  } catch (error) {
    console.log("Delete suggestion error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.post("/faq", protect, async function (req, res) {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    const faq = new FAQ({
      question,
      askedBy: req.user.userId,
    });

    await faq.save();

    res.status(201).json({
      success: true,
      message: "Question submitted successfully",
    });
  } catch (error) {
    console.log("Submit question error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/faq", async function (req, res) {
  try {
    const faqs = await FAQ.find({ isPublished: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: faqs.length,
      faqs: faqs,
    });
  } catch (error) {
    console.log("Get faqs error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/faq/all", protect, adminOnly, async function (req, res) {
  try {
    const faqs = await FAQ.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: faqs.length,
      faqs: faqs,
    });
  } catch (error) {
    console.log("Get all faqs error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.patch("/faq/:id/answer", protect, adminOnly, async function (req, res) {
  try {
    const { answer } = req.body;

    if (!answer) {
      return res.status(400).json({
        success: false,
        message: "Answer is required",
      });
    }

    const faq = await FAQ.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    faq.answer = answer;
    faq.answeredByAdmin = true;
    faq.isPublished = true;
    await faq.save();

    res.status(200).json({
      success: true,
      message: "Answer saved and FAQ published",
    });
  } catch (error) {
    console.log("Answer faq error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.delete("/faq/:id", protect, adminOnly, async function (req, res) {
  try {
    const faq = await FAQ.findByIdAndDelete(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ deleted",
    });
  } catch (error) {
    console.log("Delete faq error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

module.exports = router;
