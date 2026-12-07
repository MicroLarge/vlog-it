const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
	username: { type: String, required: true, unique: true, trim: true },
	email: { type: String, required: true, unique: true, lowercase: true, trim: true },
	telephone: { type: String, required: true },
	passwordHash: { type: String, required: true, select: false },
	avatarUrl: { type: String, default: '' },
	subscribers: { type: Number, default: 0 }
});

module.exports = mongoose.model('User', userSchema);
