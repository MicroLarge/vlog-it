const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
	author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	text: { type: String, required: true, trim: true },
}, { timestamps: true });

const vlogSchema = new mongoose.Schema({
	title: { type: String, required: true },
	author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	description: { type: String, default: '' },
	tags: { type: [String], default: [] },
	views: { type: Number, default: 0 },
	videoUrl: { type: String, required: true },
	thumbnail: { type: String, default: '' },
	likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
	createdAt: { type: Date, default: Date.now },
	comments: [commentSchema]
});

module.exports = mongoose.model('Vlog', vlogSchema);
