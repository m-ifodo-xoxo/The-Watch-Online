const mongoose = require("mongoose");

const suggestionSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    trim: true,
  },

  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  submittedName: {
    type: String,
    trim: true,
    default: "Anonymous",
  },

  status: {
    type: String,
    enum: ["unread", "read"],
    default: "unread",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Suggestion = mongoose.model("Suggestion", suggestionSchema);
module.exports = Suggestion;
