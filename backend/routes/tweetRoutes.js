const express = require("express");
const Tweet = require("../models/Tweet");
const protect = require("../middleware/authMiddleware");

const router = express.Router();


// =======================
// POST TWEET
// =======================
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
    console.log("POST TWEET ERROR:", error);
    res.status(500).json({ message: "Failed to post tweet" });
  }
});


// =======================
// GET ALL TWEETS (FEED)
// =======================
router.get("/", protect, async (req, res) => {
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
    console.log("GET TWEETS ERROR:", error);
    res.status(500).json({ message: "Failed to get tweets" });
  }
});


// =======================
// LIKE / UNLIKE TWEET
// =======================
router.put("/like/:id", protect, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: "Tweet not found" });
    }

    const userId = req.user._id;

    // Toggle Like
    if (tweet.likes.includes(userId)) {
      tweet.likes = tweet.likes.filter(id => id.toString() !== userId.toString());
    } else {
      tweet.likes.push(userId);
    }

    await tweet.save();
    res.json({
      message: "Like updated",
      tweet
    });

  } catch (error) {
    console.log("LIKE ERROR:", error);
    res.status(500).json({ message: "Error liking tweet" });
  }
});


// =======================
// COMMENT ON TWEET
// =======================
router.post("/comment/:id", protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Comment text required" });
    }

    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: "Tweet not found" });
    }

    tweet.comments.push({
      user: req.user._id,
      text
    });

    await tweet.save();

    res.json({
      message: "Comment added",
      tweet
    });

  } catch (error) {
    console.log("COMMENT ERROR:", error);
    res.status(500).json({ message: "Error adding comment" });
  }
});


// =======================
// DELETE TWEET (OWNER ONLY)
// =======================
router.delete("/:id", protect, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: "Tweet not found" });
    }

    if (tweet.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await tweet.deleteOne();

    res.json({ message: "Tweet deleted 🗑️" });

  } catch (error) {
    console.log("DELETE ERROR:", error);
    res.status(500).json({ message: "Error deleting tweet" });
  }
});

module.exports = router;
