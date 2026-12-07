const express = require('express');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const { getBaseUrl, formatUser } = require('../utils/formatters');

const router = express.Router();

router.patch('/me', requireAuth, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    const updates = {};

    if (req.body.username && req.body.username.trim()) {
      const nextUsername = req.body.username.trim();
      const taken = await User.findOne({
        username: nextUsername,
        _id: { $ne: req.userId },
      });
      if (taken) {
        return res.status(409).json({ message: 'Username is already taken' });
      }
      updates.username = nextUsername;
    }

    if (req.file) {
      updates.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: formatUser(user, getBaseUrl(req)) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
