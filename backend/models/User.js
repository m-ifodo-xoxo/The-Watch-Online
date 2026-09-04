
const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  phone: {
    type: String,
    required: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  },


  address: {
    type: String,
    required: true,
    trim: true
  },

  isStudent: {
    type: String,
    enum: ["yes", "no"],  
    required: true
  },

  maritalStatus: {
    type: String,
    enum: ["single", "married"],
    required: true
  },

  bornAgain: {
    type: String,
    enum: ["yes", "no"],
    required: true
  },

  holySpirit: {
    type: String,
    enum: ["yes", "no"],
    required: true
  },

  isBDCMember: {
    type: String,
    enum: ["yes", "no"],
    required: true
  },


  branch: {
    type: String,
    trim: true,
    default: ""
  },

  cell: {
    type: String,
    trim: true,
    default: ""
  },

  position: {
    type: String,
    trim: true,
    default: ""
  },

  wantsMembership: {
    type: String,
    enum: ["yes", "no"],
    default: "no"
  },


  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  role: {
    type: String,
    enum: ["member", "admin"],
    default: "member"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

const User = mongoose.model("User", userSchema);
module.exports = User;