const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const communitiesRouter = require('./routes/communities');
const postsRouter = require('./routes/posts');
const authRouter = require('./routes/auth');

app.use('/api/communities', communitiesRouter);
app.use('/api/posts', postsRouter);
app.use('/api/auth', authRouter);

app.get('/', (req, res) => {
    res.json({ message: 'Anonymous Chat Backend Running' });
});

module.exports = app;
