const mongoose = require("mongoose");

const sermonSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true
  },

  preacher: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    trim: true,
    default: ""
  },

  type: {
    type: String,
    enum: ["text", "audio", "video", "pdf"],
    required: true
  },

  textContent: {
    type: String,
    default: ""
  },

  filePath: {
    type: String,
    default: ""
  },

  videoUrl: {
    type: String,
    default: ""
  },

  thumbnail: {
    type: String,
    default: ""
  },

  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  isPublished: {
    type: Boolean,
    default: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  isFeatured: {
    type: Boolean,
    default: false
  }
});


const Sermon = mongoose.model("Sermon", sermonSchema);
module.exports = Sermon;