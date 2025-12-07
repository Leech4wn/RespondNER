const express = require('express');
const router = express.Router();
const fs = require('fs');
const csv = require('csv-parser');
const Post = require('../models/postModel');
const axios = require('axios');

// PREPROCESSING FUNCTION
// This function cleans the tweet text before sending it to the model.
function preprocessText(text) {
  // 1. Remove URLs
  let cleanedText = text.replace(/https?:\/\/\S+/g, '');
  
  // 2. Remove user mentions (@username)
  cleanedText = cleanedText.replace(/@\w+/g, '');

  // 3. Remove emojis and other non-alphanumeric characters (keeps basic punctuation)
  // This regex removes characters that are not basic Latin letters, numbers,
  // spaces, or common punctuation like .,!?
  cleanedText = cleanedText.replace(/[^\w\s.,!?]/g, '');

  // 4. Normalize whitespace (replace multiple spaces/newlines with a single space)
  cleanedText = cleanedText.replace(/\s+/g, ' ').trim();

  return cleanedText;
}

// --- NEW: Helper function to call the Hugging Face NER model ---
async function runNERModel(text) {
  try {
    // Calls the Python server running on the SAME machine on port 5001
    const response = await axios.post('http://localhost:5001/predict', { text });
    return response.data.entities || "No entities found.";
  } catch (error) {
    console.error("Error calling internal model API:", error.message);
    return "Error performing NER.";
  }
}

// @desc    Trigger fetching new tweets, process, and save to DB
// @route   POST /api/posts/fetch-new
// @access  Public (called from our app)
router.post('/fetch-new', async (req, res) => {
  const DATA_LIMIT = 50; // Define our database limit

  // ... (the dynamic date logic is the same)
  const today = new Date();
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(today.getDate() - 7);
  const formatDate = (date) => date.toISOString().split('T')[0];
  const sinceDate = formatDate(oneWeekAgo);
  
  // --- NEW, EXPANDED TAGLISH QUERY ---
  const query = 
    // English keywords OR Tagalog keywords
    '(baha OR lindol OR kalamidad OR bagyo OR pagguho OR buhawi) ' + 
    // Must be about the Philippines
    //'(Philippines OR Pilipinas) ' + 
    // Exclude retweets and specify language (Twitter's language detection is broad)
    '-is:retweet exclude:replies (lang:en OR lang:tl)' + 
    '-"Baha Men" -"Potcake Rescue"';
  
  const fullQueryWithDate = `${query} since:${sinceDate}`;
  console.log(`Executing search with query: ${fullQueryWithDate}`);
  // ------------------------------------
  
  const options = {
    method: 'GET',
    url: 'https://api.twitterapi.io/twitter/tweet/advanced_search',
    params: { query: fullQueryWithDate },
    headers: { 'x-api-key': process.env.TWITTERAPI_KEY }
  };

  try {
    // --- Step 1: Fetch new tweets from the API ---
    const response = await axios.request(options);
    const tweets = response.data.tweets || []; // Use empty array if no tweets are found
    console.log(`Found ${tweets.length} new tweets from API.`);
    
    // --- Step 2: Save only the new, non-duplicate posts to the DB ---
    let newPostsCount = 0;

    for (const tweet of tweets) {

      // We still save the original, raw tweet text.
      const originalText = tweet.text;
      // But we create a cleaned version to send to the model.
      const cleanedText = preprocessText(originalText);

      const existingPost = await Post.findOne({ extractedPost: originalText });
      // Skip this tweet if it's already in the database
      if (existingPost) {
        continue;
      }

      console.log(`Processing NER for tweet: "${cleanedText.substring(0, 30)}..."`);
      const namedEntities = await runNERModel(cleanedText);
      console.log(` -> Entities found: ${namedEntities}`);

      if (namedEntities && namedEntities !== "No entities found" && namedEntities !== "Error performing NER.") {
        
        // If entities were found, proceed with creating the post in the database
        await Post.create({
          timestamp: new Date(tweet.createdAt),
          extractedPost: originalText,
          namedEntities: namedEntities,
          is_flagged: false,
        });
        newPostsCount++;

      } else {
        // If no entities were found, log it and move to the next tweet
        console.log(` -> SKIPPING save for tweet with no entities.`);
      }
    }
    console.log(`Saved ${newPostsCount} new posts to the database.`);

    // --- Step 3: NEW - Prune the database to maintain the 50-post limit ---
    const totalPosts = await Post.countDocuments();
    console.log(`Total posts in DB after adding: ${totalPosts}`);

    if (totalPosts > DATA_LIMIT) {
      const postsToDeleteCount = totalPosts - DATA_LIMIT;
      console.log(`Exceeded limit. Deleting the ${postsToDeleteCount} oldest post(s).`);

      // Find the IDs of the oldest posts to delete
      const oldestPosts = await Post.find({})
        .sort({ timestamp: 1 }) // 1 for ascending (oldest first)
        .limit(postsToDeleteCount)
        .select('_id'); // Only select the ID field

      const idsToDelete = oldestPosts.map(post => post._id);

      // Delete the identified posts
      await Post.deleteMany({ _id: { $in: idsToDelete } });
      console.log('Successfully pruned old posts.');
    }
    
    res.status(200).json({ success: true, message: `Process complete. Saved ${newPostsCount} new posts.` });

  } catch (error) {
    // Improved error logging to see what the API is returning
    if (error.response) {
      console.error('Error from TwitterAPI.io:', error.response.status, error.response.data);
    } else {
      console.error('Error fetching from Twitter API:', error.message);
    }
    res.status(500).json({ success: false, message: 'Failed to fetch new tweets.' });
  }
});


// @desc    Get all posts from the database
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res) => {
  try {
    // NEW: By default, only fetch posts that are NOT flagged for the main dashboard and summary.
    // The `ValidationPage` will fetch flagged posts separately.
    const posts = await Post.find({ is_flagged: false }).sort({ timestamp: -1 }).limit(50);
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching posts' });
  }
});

// NEW: GET all flagged posts for ValidationPage
// @route   GET /api/posts/flagged
// @access  Admin-only (frontend should enforce this)
router.get('/flagged', async (req, res) => {
  try {
    const flaggedPosts = await Post.find({ is_flagged: true }).sort({ timestamp: -1 });
    res.json(flaggedPosts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// NEW: Endpoint to toggle flag status
// @route   PUT /api/posts/:id/flag
// @access  Admin/Responder (frontend should enforce this)
router.put('/:id/flag', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    post.is_flagged = !post.is_flagged; // Toggle the flag
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// NEW: Endpoint to delete a post
// @route   DELETE /api/posts/:id
// @access  Admin-only (frontend should enforce this)
router.delete('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;