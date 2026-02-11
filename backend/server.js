const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const protect = require("./middleware/authMiddleware");

dotenv.config();

const app = express();

// Connect DB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tweets", require("./routes/tweetRoutes"));


// Test Route
app.get("/", (req, res) => {
  res.send("Twitter Clone Backend + MongoDB Running ");
});


app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "Access granted ✅",
    user: req.user
  });
});
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
