const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const adminOnly = require("../middleware/adminOnly");
const upload = require("../middleware/upload");
const Sermon = require("../models/Sermon");

router.get("/", async function (req, res) {
  try {
    const sermons = await Sermon.find({ isPublished: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: sermons.length,
      sermons: sermons,
    });
  } catch (error) {
    console.log("Get sermons error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/featured", async function (req, res) {
  try {
    const sermons = await Sermon.find({
      isFeatured: true,
      isPublished: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      sermons: sermons,
    });
  } catch (error) {
    console.log("Get featured error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.get("/:id", async function (req, res) {
  try {
    const sermon = await Sermon.findById(req.params.id);

    if (!sermon || !sermon.isPublished) {
      return res.status(404).json({
        success: false,
        message: "Sermon not found",
      });
    }

    res.status(200).json({
      success: true,
      sermon: sermon,
    });
  } catch (error) {
    console.log("Get sermon error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.post(
  "/text",
  protect,
  adminOnly,
  upload.fields([{ name: "cover", maxCount: 1 }]),
  async function (req, res) {
    try {
      const { title, preacher, description, textContent } = req.body;

      if (!title || !preacher || !textContent) {
        return res.status(400).json({
          success: false,
          message: "Title, preacher and content are required",
        });
      }

      const sermon = new Sermon({
        title,
        preacher,
        description,
        type: "text",
        textContent,
        thumbnail: req.files && req.files.cover ? req.files.cover[0].path : "",
        uploadedBy: req.user.userId,
      });

      await sermon.save();

      res.status(201).json({
        success: true,
        message: "Text sermon uploaded successfully",
        sermon: sermon,
      });
    } catch (error) {
      console.log("Text sermon error:", error);
      res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  },
);

router.post(
  "/audio",
  protect,
  adminOnly,
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async function (req, res) {
    try {
      const { title, preacher, description } = req.body;

      if (!title || !preacher) {
        return res.status(400).json({
          success: false,
          message: "Title and preacher are required",
        });
      }

      if (!req.files || !req.files.audio) {
        return res.status(400).json({
          success: false,
          message: "Audio file is required",
        });
      }

      const sermon = new Sermon({
        title,
        preacher,
        description,
        type: "audio",
        filePath: req.files.audio[0].path,
        thumbnail: req.files.cover ? req.files.cover[0].path : "",
        uploadedBy: req.user.userId,
      });

      await sermon.save();

      res.status(201).json({
        success: true,
        message: "Audio sermon uploaded successfully",
        sermon: sermon,
      });
    } catch (error) {
      console.log("Audio sermon error:", error);
      res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  },
);

router.post(
  "/video",
  protect,
  adminOnly,
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async function (req, res) {
    try {
      const { title, preacher, description, videoUrl } = req.body;

      if (!title || !preacher) {
        return res.status(400).json({
          success: false,
          message: "Title and preacher are required",
        });
      }

      if (!req.files?.video && !videoUrl) {
        return res.status(400).json({
          success: false,
          message: "Either a video file or YouTube link is required",
        });
      }

      const sermon = new Sermon({
        title,
        preacher,
        description,
        type: "video",
        filePath: req.files?.video ? req.files.video[0].path : "",
        videoUrl: videoUrl || "",
        thumbnail: req.files?.cover ? req.files.cover[0].path : "",
        uploadedBy: req.user.userId,
      });

      await sermon.save();

      res.status(201).json({
        success: true,
        message: "Video sermon uploaded successfully",
        sermon: sermon,
      });
    } catch (error) {
      console.log("Video sermon error:", error);
      res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  },
);

router.post(
  "/pdf",
  protect,
  adminOnly,
  upload.fields([
    { name: "pdf", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async function (req, res) {
    try {
      const { title, preacher, description } = req.body;

      if (!title || !preacher) {
        return res.status(400).json({
          success: false,
          message: "Title and preacher are required",
        });
      }

      if (!req.files || !req.files.pdf) {
        return res.status(400).json({
          success: false,
          message: "PDF file is required",
        });
      }

      const sermon = new Sermon({
        title,
        preacher,
        description,
        type: "pdf",
        filePath: req.files.pdf[0].path,
        thumbnail: req.files.cover ? req.files.cover[0].path : "",
        uploadedBy: req.user.userId,
      });

      await sermon.save();

      res.status(201).json({
        success: true,
        message: "PDF sermon uploaded successfully",
        sermon: sermon,
      });
    } catch (error) {
      console.log("PDF sermon error:", error);
      res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  },
);

router.delete("/:id", protect, adminOnly, async function (req, res) {
  try {
    const sermon = await Sermon.findByIdAndDelete(req.params.id);

    if (!sermon) {
      return res.status(404).json({
        success: false,
        message: "Sermon not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Sermon deleted successfully",
    });
  } catch (error) {
    console.log("Delete sermon error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

router.patch("/:id/publish", protect, adminOnly, async function (req, res) {
  try {
    const sermon = await Sermon.findById(req.params.id);

    if (!sermon) {
      return res.status(404).json({
        success: false,
        message: "Sermon not found",
      });
    }

    sermon.isPublished = !sermon.isPublished;
    await sermon.save();

    res.status(200).json({
      success: true,
      message: sermon.isPublished ? "Sermon published" : "Sermon hidden",
      isPublished: sermon.isPublished,
    });
  } catch (error) {
    console.log("Toggle publish error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});

module.exports = router;
