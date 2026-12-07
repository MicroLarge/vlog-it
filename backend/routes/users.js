const fs = require('fs');
const express = require('express');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const { getBaseUrl, formatUser } = require('../utils/formatters');

const router = express.Router();

function cleanupFile(file) {
  if (file?.path) {
    fs.promises.unlink(file.path).catch(() => {});
  }
}

router.patch('/me', requireAuth, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    const body = req.body || {};
    const updates = {};

    if (typeof body.username === 'string' && body.username.trim()) {
      const nextUsername = body.username.trim();
      const taken = await User.findOne({
        username: nextUsername,
        _id: { $ne: req.userId },
      });
      if (taken) {
        cleanupFile(req.file);
        return res.status(409).json({ message: 'Username is already taken' });
      }
      updates.username = nextUsername;
    }

    if (req.file) {
      updates.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { returnDocument: 'after' });
    if (!user) {
      cleanupFile(req.file);
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: formatUser(user, getBaseUrl(req)) });
  } catch (error) {
    cleanupFile(req.file);
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'Username is already taken' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
