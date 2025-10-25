// src/Chat.js
import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

// Establish the connection outside the component or in useEffect with memoization
const SOCKET_SERVER_URL = 'http://localhost:5000';
// This socket instance will be created and reused across renders
const socket = io(SOCKET_SERVER_URL); 

function ChatApp() {
    const [username, setUsername] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    
    const messagesEndRef = useRef(null); // Ref for auto-scrolling

    // --- 1. Connection and Listener Setup (Runs on mount) ---
    useEffect(() => {
        // Basic connection check (optional)
        socket.on('connect', () => {
            console.log('Client connected to server.');
        });
        
        // Listener for incoming messages from the server
        socket.on('receiveMessage', (msg) => {
            // Update the state with the new message
            setMessages((prevMessages) => [...prevMessages, msg]);
        });

        // Cleanup function: Disconnect socket when component unmounts
        return () => {
            socket.off('receiveMessage');
            socket.disconnect();
        };
    }, []); // Empty array ensures setup runs only on mount

    // --- 2. Auto-scrolling to the latest message ---
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]); // Run whenever messages state changes

    // --- 3. Handlers ---
    const handleLogin = (e) => {
        e.preventDefault();
        if (username.trim()) {
            setIsLoggedIn(true);
            // System message for the user joining
            setMessages(prev => [...prev, { user: 'System', text: `Welcome, ${username}!`, timestamp: new Date().toLocaleTimeString() }]);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (message.trim() && isLoggedIn) {
            const messageData = {
                user: username,
                text: message,
                timestamp: new Date().toLocaleTimeString()
            };

            // Emit the message to the server
            socket.emit('sendMessage', messageData); 
            
            setMessage(''); // Clear input field
        }
    };

    // --- 4. Render Logic ---
    if (!isLoggedIn) {
        return (
            <div style={styles.loginContainer}>
                <h1>Enter Your Name</h1>
                <form onSubmit={handleLogin}>
                    <input
                        type="text"
                        placeholder="Your Name"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                    <button type="submit">Join Chat</button>
                </form>
            </div>
        );
    }

    return (
        <div style={styles.chatContainer}>
            <h2 style={styles.header}>Real-Time Chat ({username})</h2>
            
            {/* Message Display Area */}
            <div style={styles.messageBox}>
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        style={{
                            ...styles.message, 
                            ...(msg.user === username ? styles.ownMessage : styles.otherMessage),
                            ...(msg.user === 'System' ? styles.systemMessage : {})
                        }}
                    >
                        <span style={styles.messageUser}>{msg.user}:</span>
                        <span style={styles.messageText}>{msg.text}</span>
                        <span style={styles.messageTimestamp}>{msg.timestamp}</span>
                    </div>
                ))}
                <div ref={messagesEndRef} /> {/* For scrolling */}
            </div>

            {/* Message Input Form */}
            <form onSubmit={handleSendMessage} style={styles.inputForm}>
                <input
                    type="text"
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    style={styles.inputField}
                    required
                />
                <button type="submit" style={styles.sendButton}>Send</button>
            </form>
        </div>
    );
}

// Basic styles for visualization
const styles = {
    // ... (Styles for container, message box, input form etc. - omitted for brevity)
    chatContainer: { maxWidth: '600px', margin: '20px auto', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', flexDirection: 'column', height: '80vh' },
    messageBox: { flexGrow: 1, overflowY: 'auto', padding: '10px', backgroundColor: '#f9f9f9' },
    message: { marginBottom: '8px', padding: '5px 10px', borderRadius: '5px', maxWidth: '80%', display: 'flex', flexDirection: 'column' },
    ownMessage: { alignSelf: 'flex-end', backgroundColor: '#dcf8c6', marginLeft: 'auto' },
    otherMessage: { alignSelf: 'flex-start', backgroundColor: '#fff', marginRight: 'auto', border: '1px solid #eee' },
    systemMessage: { alignSelf: 'center', backgroundColor: '#ffeaa7', textAlign: 'center', margin: '5px 0', fontSize: '0.8em', color: '#666' },
    messageUser: { fontWeight: 'bold', fontSize: '0.9em' },
    messageText: { fontSize: '1em' },
    messageTimestamp: { fontSize: '0.7em', color: '#888', textAlign: 'right' },
    inputForm: { display: 'flex', padding: '10px', borderTop: '1px solid #ccc' },
    inputField: { flexGrow: 1, padding: '10px', border: '1px solid #ddd', borderRadius: '5px 0 0 5px' },
    sendButton: { padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '0 5px 5px 0', cursor: 'pointer' },
    header: { textAlign: 'center', padding: '10px', borderBottom: '1px solid #eee', backgroundColor: '#f0f0f0' },
    loginContainer: { textAlign: 'center', padding: '50px' }
};

export default ChatApp;