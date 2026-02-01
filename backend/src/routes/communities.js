const express = require('express');
const router = express.Router();
const Community = require('../models/Community');
const Membership = require('../models/Membership');

// Create Community
router.post('/', async (req, res) => {
    const { id, name, description } = req.body;
    const userId = req.headers['x-user-id'];

    if (!id || !name || !userId) {
        return res.status(400).json({ error: 'ID, Name and Auth required' });
    }

    try {
        const community = await Community.create({ id, name, description });
        // Automatically join the creator
        await Membership.create({ userId, communityId: id });
        res.status(201).json(community);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Community ID already exists' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Get All Communities
router.get('/', async (req, res) => {
    try {
        const communities = await Community.find({}).lean();
        const communitiesWithStats = await Promise.all(communities.map(async (c) => {
            const memberCount = await Membership.countDocuments({ communityId: c.id });
            return { ...c, memberCount };
        }));
        res.json(communitiesWithStats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Join Community
router.post('/:id/join', async (req, res) => {
    const userId = req.headers['x-user-id'];
    const communityId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Auth required' });

    try {
        await Membership.create({ userId, communityId });
        res.json({ success: true, communityId });
    } catch (err) {
        // duplicate key error is fine, means already joined
        if (err.code === 11000) return res.json({ success: true, message: 'Already joined' });
        res.status(500).json({ error: err.message });
    }
});

// Leave Community
router.post('/:id/leave', async (req, res) => {
    const userId = req.headers['x-user-id'];
    const communityId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Auth required' });

    try {
        await Membership.deleteOne({ userId, communityId });
        res.json({ success: true, communityId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Seed route for dev
router.post('/seed', async (req, res) => {
    const count = await Community.countDocuments();
    if (count === 0) {
        await Community.insertMany([
            { id: 'anon-updates', name: 'Anonymous Updates', description: 'Official updates and news.' }, // Default community
            { id: 'dev-help', name: 'Developer Help', description: 'Coding questions and answers' },
            { id: 'finance-qna', name: 'Finance Q&A', description: 'Money matters and advice' },
            { id: 'startup-ideas', name: 'Startup Ideas', description: 'Validate your ideas.' }
        ]);
        return res.json({ message: 'Seeded' });
    }
    res.json({ message: 'Already seeded' });
});

// Search Communities
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);
        const regex = new RegExp(q, 'i');
        const communities = await Community.find({
            $or: [
                { name: regex },
                { description: regex }
            ]
        }).limit(20);
        res.json(communities);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
