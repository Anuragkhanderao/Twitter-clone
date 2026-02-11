const express = require("express");
const Tweet = require("../models/Tweet");
const protect = require("../middleware/authMiddleware");
const {
  createTweet,
  getTweets,
  likeTweet,
  deleteTweet
} = require("../controllers/tweetController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const tweet = await Tweet.create({
      text: req.body.text,
      user: req.user._id
    });

    res.status(201).json({
      message: "Tweet posted 🐦",
      tweet
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to post tweet", error });
  }
});
// Get All Tweets
router.get("/", protect , async (req, res) => {
  try {
    const tweets = await Tweet.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tweets.length,
      tweets
    });
  } catch (error) {
    res.status(500).json({ message: "failed to get tweet", error });
  }
});
router.post("/", authMiddleware, createTweet);
router.get("/", getTweets);
router.put("/like/:id", authMiddleware, likeTweet);
router.delete("/:id", authMiddleware, deleteTweet);


module.exports = router;
