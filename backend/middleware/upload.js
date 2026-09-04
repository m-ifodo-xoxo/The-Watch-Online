const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.mimetype.startsWith("audio/")) {
      cb(null, "uploads/audio");
    } else if (file.mimetype.startsWith("video/")) {
      cb(null, "uploads/video");
    } else if (file.mimetype === "application/pdf") {
      cb(null, "uploads/pdfs");
    } else if (file.mimetype.startsWith("image/")) {
      cb(null, "uploads/covers");
    } else {
      cb(null, "uploads");
    }
  },

  filename: function (req, file, cb) {
    const uniqueName =
      Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, uniqueName);
  },
});

const fileFilter = function (req, file, cb) {
  const allowedTypes = [
    "audio/mpeg",
    "audio/wav",
    "video/mp4",
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

module.exports = upload;
