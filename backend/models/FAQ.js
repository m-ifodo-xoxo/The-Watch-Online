const mongoose = require("mongoose");

const faqSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true,
  },

  answer: {
    type: String,
    trim: true,
    default: "",
  },

  askedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  answeredByAdmin: {
    type: Boolean,
    default: false,
  },

  isPublished: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const FAQ = mongoose.model("FAQ", faqSchema);
module.exports = FAQ;
