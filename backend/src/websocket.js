const WebSocket = require('ws');
const postService = require('./services/post.service');

// Note: In a real app, we would authenticate the socket connection using the token/userId.
// For this MVP, we will expect clients to send their userId with messages.

const initWebSocket = (server) => {
    const wss = new WebSocket.Server({ server });

    wss.on('connection', (ws) => {
        console.log('New client connected');

        // We can track subscriptions here if we want to filter messages
        // ws.subscribedCommunities = new Set();

        ws.on('message', async (message) => {
            try {
                const data = JSON.parse(message);

                switch (data.type) {
                    case 'NEW_POST':
                        // data: { type, communityId, title, body, userId }
                        if (!data.userId || !data.communityId) return;

                        try {
                            const newPost = await postService.createPost(
                                data.communityId,
                                data.title,
                                data.body,
                                data.userId
                            );

                            // Broadcast to everyone (Filtering logic would go here)
                            broadcast(wss, {
                                type: 'NEW_POST',
                                post: newPost
                            });
                        } catch (e) { console.error(e); }
                        break;

                    case 'NEW_COMMENT':
                        // data: { type, postId, body, communityId, userId }
                        if (!data.userId || !data.postId) return;

                        try {
                            const newComment = await postService.createComment(
                                data.postId,
                                data.body,
                                data.userId
                            );

                            // Broadcast
                            broadcast(wss, {
                                type: 'NEW_COMMENT',
                                comment: newComment,
                                communityId: data.communityId
                            });
                        } catch (e) { console.error(e); }
                        break;
                }
            } catch (e) {
                console.error('WebSocket Error:', e);
            }
        });
    });

    return wss;
};

function broadcast(wss, msgObj) {
    const msg = JSON.stringify(msgObj);
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(msg);
        }
    });
}

module.exports = initWebSocket;
