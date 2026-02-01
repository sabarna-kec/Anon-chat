const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
    communityId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    // author information snapshot
    authorName: { type: String, required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, select: false }, // Hidden by default
    upvotes: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    isReported: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
