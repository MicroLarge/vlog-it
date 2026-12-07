const express = require('express');
const mongoose = require('mongoose');
const Vlog = require('../models/Vlog');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { uploadVideo } = require('../middleware/upload');
const { getBaseUrl, formatVlog, formatComment } = require('../utils/formatters');

const router = express.Router();

function parseTags(rawTags) {
  if (Array.isArray(rawTags)) {
	return rawTags.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof rawTags === 'string') {
	const parsed = JSON.parse(rawTags);
	if (Array.isArray(parsed)) {
		return parsed.map((t) => String(t).trim()).filter(Boolean);
	}
	return rawTags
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
	const title = (req.body.title || '').trim();
	const description = (req.body.description || '').trim();
	const tags = parseTags(req.body.tags);

	if (!title) {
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

	if (req.body.title !== undefined && req.body.title.trim()) {
	  vlog.title = req.body.title.trim();
	}
	if (req.body.description !== undefined) {
	  vlog.description = String(req.body.description).trim();
	}
	if (req.body.tags !== undefined) {
	  vlog.tags = parseTags(req.body.tags);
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

	const text = (req.body.text || '').trim();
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
	res.status(201).json(formatComment(created));
  } catch (error) {
	console.error(error);
	res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
