const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { getBaseUrl, formatUser } = require('../utils/formatters');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

router.post('/register', async (req, res) => {
  try {
    const body = req.body || {};
    const username = String(body.username || body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const telephone = String(body.telephone || '').trim();
    const password = String(body.password || '');

    if (!username || !email || !telephone || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({
        message:
          existing.email === email
            ? 'An account with this email already exists'
            : 'Username is already taken',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username,
      email,
      telephone,
      passwordHash,
    });

    const token = signToken(newUser._id);
    res.status(201).json({
      token,
      user: formatUser(newUser, getBaseUrl(req)),
    });
  } catch (error) {
    if (error?.code === 11000) {
      const field = error.keyPattern?.email ? 'An account with this email already exists' : 'Username is already taken';
      return res.status(409).json({ message: field });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: formatUser(user, getBaseUrl(req)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    res.json({ user: formatUser(user, getBaseUrl(req)) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out' });
});

router.post('/forgot-password', async (req, res) => {
  try {
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (user) {
      console.log(`Password reset requested for ${email}`);
    }

    res.json({ message: 'If an account exists for this email, reset instructions were sent.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
