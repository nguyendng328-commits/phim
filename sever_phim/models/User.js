const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true }, 
    password: { type: String, required: true },
    role: { type: String, default: 'user' },
    avatar: { type: String, default: '' },
    watchHistory: [{
        slug: { type: String, required: true },
        name: { type: String }, 
        poster: { type: String },
        content: { type: String },
        episodeCount: { type: String }, 
        watchedAt: { type: Date, default: Date.now }
    }]
});

module.exports = mongoose.model('User', userSchema);