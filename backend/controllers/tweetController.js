const Tweet = require("../models/Tweet");

// Create Tweet
exports.createTweet = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Tweet content is required" });
    }

    const tweet = await Tweet.create({
      user: req.user.id,
      content
    });

    res.status(201).json({ success: true, tweet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Tweets
exports.getTweets = async (req, res) => {
  try {
    const tweets = await Tweet.find()
      .populate("user", "name username")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, tweets });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Like Tweet
exports.likeTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: "Tweet not found" });
    }

    if (tweet.likes.includes(req.user.id)) {
      tweet.likes.pull(req.user.id);
    } else {
      tweet.likes.push(req.user.id);
    }

    await tweet.save();
    res.json({ success: true, likes: tweet.likes.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Tweet
exports.deleteTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: "Tweet not found" });
    }

    if (tweet.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await tweet.deleteOne();
    res.json({ success: true, message: "Tweet deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
