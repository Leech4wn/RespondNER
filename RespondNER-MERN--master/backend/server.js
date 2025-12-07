const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');

// Connect to the database
connectDB();

const app = express();

const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/users', userRoutes); // All routes in userRoutes.js will be prefixed with /api/users
app.use('/api/posts', postRoutes);

// A simple root route for testing
app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to the RespondNER API!' });
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});