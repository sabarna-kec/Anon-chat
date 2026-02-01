const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

const createPost = async (communityId, title, body, userId) => {
    // Look up author name from User table
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const post = await Post.create({
        communityId,
        title,
        body,
        authorName: user.username, // Snapshot username
        authorId: userId,
    });
    return post;
};

const createComment = async (postId, body, userId, parentId = null) => {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const comment = await Comment.create({
        postId,
        body,
        authorName: user.username,
        authorId: userId,
        parentId
    });

    // Increment comment count on post
    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    return comment;
};

const upvotePost = async (postId) => {
    return await Post.findByIdAndUpdate(postId, { $inc: { upvotes: 1 } }, { new: true });
};

const reportPost = async (postId) => {
    return await Post.findByIdAndUpdate(postId, { isReported: true }, { new: true });
};

const upvoteComment = async (commentId) => {
    return await Comment.findByIdAndUpdate(commentId, { $inc: { upvotes: 1 } }, { new: true });
};

const reportComment = async (commentId) => {
    return await Comment.findByIdAndUpdate(commentId, { isReported: true }, { new: true });
};

const getPostsByCommunity = async (communityId) => {
    return await Post.find({ communityId, isReported: { $ne: true } }).sort({ createdAt: -1 });
};

const getDiscoveryFeed = async () => {
    // Return latest posts from ALL communities, excluding reported ones
    return await Post.find({ isReported: { $ne: true } }).sort({ createdAt: -1 }).limit(50);
};

const getPostById = async (postId) => {
    return await Post.findById(postId);
};

const getCommentsByPostId = async (postId) => {
    // Only return non-reported comments
    return await Comment.find({ postId, isReported: { $ne: true } }).sort({ createdAt: 1 });
};

const searchPosts = async (query) => {
    const regex = new RegExp(query, 'i');
    return await Post.find({
        isReported: { $ne: true },
        $or: [
            { title: regex },
            { body: regex }
        ]
    }).sort({ createdAt: -1 }).limit(50);
};

module.exports = {
    createPost,
    createComment,
    getPostsByCommunity,
    getDiscoveryFeed,
    getPostById,
    getCommentsByPostId,
    upvotePost,
    reportPost,
    upvoteComment,
    reportComment,
    searchPosts
};
