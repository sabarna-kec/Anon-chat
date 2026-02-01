const express = require('express');
const router = express.Router();
const authService = require('../services/auth.service');

// Suggest Username
router.get('/suggest', (req, res) => {
    const username = authService.suggestUsername();
    res.json({ username });
});

// Setup/Register
router.post('/setup', async (req, res) => {
    try {
        const { username } = req.body;
        if (!username) return res.status(400).json({ error: 'Username required' });

        const user = await authService.registerUser(username);
        res.json(user);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// "Me" Endpoint - Check Identity
router.get('/me', async (req, res) => {
    const userId = req.headers['x-user-id']; // Simple header auth for MVP
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });

    const data = await authService.getUserWithMemberships(userId);
    if (!data) return res.status(404).json({ error: 'User not found' });

    res.json(data);
});

module.exports = router;
