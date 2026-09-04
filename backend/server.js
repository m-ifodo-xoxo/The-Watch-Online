require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

mongoose
  .connect(process.env.MONGO_URI)
  .then(function () {
    console.log("Connected to MongoDB successfully");
  })
  .catch(function (error) {
    console.log("Database connection failed:", error);
  });

const authRoutes = require("./routes/auth");
const memberRoutes = require("./routes/members");
const adminRoutes = require("./routes/admin");
const sermonRoutes = require("./routes/sermons");
const testimoniesRoutes = require("./routes/testimonies");
const suggestionsRoutes = require("./routes/suggestions");


app.use("/auth", authRoutes);
app.use("/members", memberRoutes);
app.use("/admin", adminRoutes);
app.use("/sermons", sermonRoutes);
app.use("/testimonies", testimoniesRoutes);
app.use("/suggestions", suggestionsRoutes);


const PORT = process.env.PORT;
app.listen(PORT, function () {
  console.log(`Server is running on http://localhost:${PORT}`);
});
