const express = require('express');
const router = express.Router();
const postService = require('../services/post.service');

// Discovery Feed (All posts)
router.get('/discovery', async (req, res) => {
    try {
        const posts = await postService.getDiscoveryFeed();
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Posts for a Community
router.get('/community/:communityId', async (req, res) => {
    try {
        const { communityId } = req.params;
        const posts = await postService.getPostsByCommunity(communityId);
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Single Post + Comments
router.get('/details/:postId', async (req, res) => {
    try {
        const { postId } = req.params;
        const post = await postService.getPostById(postId);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        const comments = await postService.getCommentsByPostId(postId);
        res.json({ post, comments });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create Post
router.post('/', async (req, res) => {
    try {
        const { communityId, title, body, userId } = req.body;
        if (!communityId || !title || !body || !userId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const post = await postService.createPost(communityId, title, body, userId);
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add Comment (optionally as a reply)
router.post('/:postId/comments', async (req, res) => {
    try {
        const { postId } = req.params;
        const { body, userId, parentId } = req.body;
        if (!body || !userId) {
            return res.status(400).json({ error: 'Body and userId required' });
        }
        const comment = await postService.createComment(postId, body, userId, parentId);
        res.json(comment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Upvote Comment
router.post('/comments/:commentId/upvote', async (req, res) => {
    try {
        const { commentId } = req.params;
        const comment = await postService.upvoteComment(commentId);
        res.json(comment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Report Comment
router.post('/comments/:commentId/report', async (req, res) => {
    try {
        const { commentId } = req.params;
        await postService.reportComment(commentId);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Upvote Post
router.post('/:postId/upvote', async (req, res) => {
    try {
        const { postId } = req.params;
        const post = await postService.upvotePost(postId);
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Report Post
router.post('/:postId/report', async (req, res) => {
    try {
        const { postId } = req.params;
        await postService.reportPost(postId);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Search Posts
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);
        const posts = await postService.searchPosts(q);
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
