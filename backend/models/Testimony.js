const mongoose = require("mongoose");

const testimonySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  content: {
    type: String,
    required: true,
    trim: true,
  },

  category: {
    type: String,
    enum: ["Healing", "Salvation", "Financial", "Academic", "Other"],
    required: true,
  },

  submittedName: {
    type: String,
    trim: true,
    default: "Anonymous",
  },

  status: {
    type: String,
    enum: ["pending", "approved"],
    default: "pending",
  },

  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Testimony = mongoose.model("Testimony", testimonySchema);
module.exports = Testimony;
