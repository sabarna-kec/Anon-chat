const http = require('http');
const dotenv = require('dotenv');
const app = require('./app');
const initWebSocket = require('./websocket');
const connectDB = require('./db/mongoose');

dotenv.config();

// Connect to Database
connectDB();

const port = process.env.PORT || 5000;

// HTTP Server
const server = http.createServer(app);

// Initialize WebSockets
initWebSocket(server);

// Start server
server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`WebSocket server ready`);
});
