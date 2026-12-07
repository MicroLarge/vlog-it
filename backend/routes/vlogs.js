const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const Vlog = require('../models/Vlog');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { uploadVideo } = require('../middleware/upload');
const { getBaseUrl, formatVlog, formatComment } = require('../utils/formatters');

const router = express.Router();

function cleanupFile(file) {
  if (file?.path) {
    fs.promises.unlink(file.path).catch(() => {});
  }
}

function parseTags(rawTags) {
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof rawTags === 'string') {
    const trimmed = rawTags.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => String(t).trim()).filter(Boolean);
      }
    } catch {
      // Fall back to comma-separated tags
    }
    return trimmed
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

router.get('/', optionalAuth, async (req, res) => {
  try {
    const vlogs = await Vlog.find()
      .sort({ createdAt: -1 })
      .populate('author', 'username')
      .populate('comments.author', 'username');

    const baseUrl = getBaseUrl(req);
    res.json(vlogs.map((v) => formatVlog(v, req.userId, baseUrl)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', requireAuth, uploadVideo.single('video'), async (req, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const description = String(body.description || '').trim();
    const tags = parseTags(body.tags);

    if (!title) {
      cleanupFile(req.file);
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Video file is required' });
    }

    const vlog = await Vlog.create({
      title,
      description,
      tags: tags.length > 0 ? tags : ['IT'],
      author: req.userId,
      videoUrl: `/uploads/videos/${req.file.filename}`,
      thumbnail: '',
    });

    await vlog.populate('author', 'username');
    res.status(201).json(formatVlog(vlog, req.userId, getBaseUrl(req)));
  } catch (error) {
    cleanupFile(req.file);
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid vlog id' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ message: 'Vlog not found' });
    }
    if (vlog.author.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only edit your own vlogs' });
    }

    const body = req.body || {};
    if (body.title !== undefined && String(body.title).trim()) {
      vlog.title = String(body.title).trim();
    }
    if (body.description !== undefined) {
      vlog.description = String(body.description).trim();
    }
    if (body.tags !== undefined) {
      vlog.tags = parseTags(body.tags);
    }

    await vlog.save();
    await vlog.populate('author', 'username');
    await vlog.populate('comments.author', 'username');

    res.json(formatVlog(vlog, req.userId, getBaseUrl(req)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid vlog id' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ message: 'Vlog not found' });
    }
    if (vlog.author.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own vlogs' });
    }

    await vlog.deleteOne();
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/view', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid vlog id' });
    }

    const vlog = await Vlog.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { returnDocument: 'after' }
    );
    if (!vlog) {
      return res.status(404).json({ message: 'Vlog not found' });
    }

    res.json({ views: vlog.views });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid vlog id' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ message: 'Vlog not found' });
    }

    const alreadyLiked = vlog.likedBy.some((id) => id.toString() === req.userId);
    if (alreadyLiked) {
      vlog.likedBy.pull(req.userId);
    } else {
      vlog.likedBy.addToSet(req.userId);
    }

    await vlog.save();
    res.json({
      likes: vlog.likedBy.length,
      liked: !alreadyLiked,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/comments', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid vlog id' });
    }

    const body = req.body || {};
    const text = String(body.text || '').trim();
    if (!text) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ message: 'Vlog not found' });
    }

    vlog.comments.push({ author: req.userId, text });
    await vlog.save();
    await vlog.populate('comments.author', 'username');

    const created = vlog.comments[vlog.comments.length - 1];
    res.status(201).json(formatComment(created, req.userId, vlog.author.toString()));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id/comments/:commentId', requireAuth, async (req, res) => {
  try {
    if (
      !mongoose.isValidObjectId(req.params.id) ||
      !mongoose.isValidObjectId(req.params.commentId)
    ) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ message: 'Vlog not found' });
    }

    const comment = vlog.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const isCommentAuthor = comment.author.toString() === req.userId;
    const isVlogAuthor = vlog.author.toString() === req.userId;
    if (!isCommentAuthor && !isVlogAuthor) {
      return res.status(403).json({
        message: 'You can only delete your own comments or comments on your own vlogs',
      });
    }

    vlog.comments.pull(comment._id);
    await vlog.save();
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
