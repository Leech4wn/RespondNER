const express = require('express');
const router = express.Router();
const User = require('../models/userModel');

// @desc    Authenticate user & get token (we'll add tokens later)
// @route   POST /api/users/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && user.password === password) { // In a real app, use bcrypt to compare passwords
      res.json({
        success: true,
        message: 'Login successful.',
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          is_admin: user.is_admin,
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Get all user accounts
// @route   GET /api/users
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}).select('-password'); // Find all users, exclude password
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add a new user
// @route   POST /api/users
// @access  Admin
router.post('/', async (req, res) => {
  const { username, email, password, agency_name, is_admin } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const user = await User.create({ username, email, password, agency_name, is_admin });
    res.status(201).json({_id: user._id, username: user.username, email: user.email});
  } catch (error) {
    res.status(400).json({ message: 'Invalid user data' });
  }
});

// @desc    Delete multiple users
// @route   DELETE /api/users
// @access  Admin
router.delete('/', async (req, res) => {
  const { ids } = req.body; // Expect an array of IDs
  try {
    const result = await User.deleteMany({ _id: { $in: ids } });
    res.json({ message: `${result.deletedCount} users removed` });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update a user
// @route   PUT /api/users/:id
// @access  Admin
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.username = req.body.username || user.username;
      user.email = req.body.email || user.email;
      user.agency_name = req.body.agency_name || user.agency_name;
      
      // NEW: Update is_admin status. We check if it's undefined to avoid accidentally setting it to false.
      if (req.body.is_admin !== undefined) {
          user.is_admin = req.body.is_admin;
      }
      
      // Update password only if a new one is provided
      if (req.body.password) {
        user.password = req.body.password; // In real app, hash this
      }
      
      const updatedUser = await user.save();
      // Send back the updated user data (excluding password)
      res.json({
        _id: updatedUser._id, 
        username: updatedUser.username, 
        email: updatedUser.email,
        is_admin: updatedUser.is_admin,
        agency_name: updatedUser.agency_name,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;