// chat-server/server.js
const express = require('express');
const http = require('http'); // Required for Socket.io integration
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const PORT = 5000;

// 1. Create the HTTP server using the Express app handler
const server = http.createServer(app);

// 2. Configure CORS for Socket.io (IMPORTANT for client connection)
const io = new Server(server, {
    cors: {
        // Allows connection from the React frontend running on port 3000
        origin: "http://localhost:3000", 
        methods: ["GET", "POST"]
    }
});

app.use(cors()); // CORS for standard HTTP requests (though not strictly needed here)

// --- Socket.io Logic ---
io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // Handle incoming messages from any client
    socket.on('sendMessage', (data) => {
        // Log the message on the server
        console.log(`Message received from ${data.user}: ${data.text}`);
        
        // Broadcast the message to ALL connected clients, including the sender
        io.emit('receiveMessage', data); 
    });

    // Handle client disconnection
    socket.on('disconnect', () => {
        console.log(`❌ User disconnected: ${socket.id}`);
        // Optional: Broadcast a notification that a user left
        io.emit('receiveMessage', { 
            user: 'System', 
            text: `User ${socket.id.substring(0, 4)} has left the chat.`,
            timestamp: new Date().toLocaleTimeString()
        });
    });
});

// Start the combined HTTP/Socket.io server
server.listen(PORT, () => {
    console.log(`📡 Socket.io Server running on http://localhost:${PORT}`);
});