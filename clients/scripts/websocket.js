export function createWebSocketClient(url) {
    let socket = null;
    let isConnected = false;
    let currentRoom = null;
    let availableRooms = [];
    let channelIds = {}; // Map to store channel names -> IDs
    const roomMessages = new Map();
    let typingTimeout = null;
    const typingUsers = new Map(); // Store typing users per room
    let lastMessageTime = 0; // Anti-flood cooldown tracking
    const COOLDOWN_MS = 1500; // 1.5 seconds cooldown

    // Fetch available rooms from API
    async function fetchAvailableRooms() {
        try {
            const userRole = sessionStorage.getItem('userRole');
            const endpoint = userRole === 'ADMIN' ? '/chat/channels' : '/chat/user-channels';
            const response = await fetch(url + endpoint);
            const data = await response.json();
            availableRooms = data.channels || [];
            
            // Store channel IDs if available
            if (data.channelIds) {
                channelIds = data.channelIds;
            }
            
            // Initialize message storage for each room
            availableRooms.forEach(room => {
                if (!roomMessages.has(room)) {
                    roomMessages.set(room, []);
                }
            });
            
            return availableRooms;
        } catch (error) {
            console.error('Error fetching channels:', error);
            // Fallback to default rooms if API fails
            availableRooms = ['Lobby'];
            availableRooms.forEach(room => {
                if (!roomMessages.has(room)) {
                    roomMessages.set(room, []);
                }
            });
            return availableRooms;
        }
    }

    function connect() {
        if (!isConnected) {
            socket = io(url, {
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionDelayMax: 5000,
                reconnectionAttempts: 5,
            });

            socket.on('connect', () => {
                isConnected = true;
                const username = sessionStorage.getItem('username') || 'Anonymous';
                joinRoom(availableRooms[0] || 'Lobby', username);
            });

            socket.on('message', (data) => {
                addMessage(data.room, data.username, data.message);
            });

            socket.on('typing', (data) => {
                handleTypingIndicator(data.username, data.room);
            });

            socket.on('channelUpdate', (data) => {
                // Refresh available rooms when channels are created/deleted
                fetchAvailableRooms().then(() => {
                    // If current room was deleted, switch to first available room
                    if (!availableRooms.includes(currentRoom)) {
                        const username = sessionStorage.getItem('username') || 'Anonymous';
                        currentRoom = null;
                        if (availableRooms.length > 0) {
                            joinRoom(availableRooms[0], username);
                        }
                    }
                    updateRoomButtons();
                });
            });

            socket.on('disconnect', () => {
                isConnected = false;
            });

            socket.on('error', (error) => {
                console.error('WebSocket error:', error);
            });
        }
    }

    function addMessage(room, username, message) {
        const msgData = {
            username,
            message,
            time: new Date().toLocaleTimeString(),
        };
        
        if (!roomMessages.has(room)) {
            roomMessages.set(room, []);
        }
        
        roomMessages.get(room).push(msgData);

        // Update display if it's the current room
        if (currentRoom === room) {
            displayRoomMessages(room);
        }
    }

    function displayRoomMessages(room) {
        const messageElement = document.getElementById('messageDisplay');
        if (!messageElement) return;

        const messages = roomMessages.get(room) || [];
        messageElement.innerHTML = '';
        
        messages.forEach(msg => {
            const msgHTML = `<p><strong>${msg.username}</strong> [${msg.time}]: ${msg.message}</p>`;
            messageElement.innerHTML += msgHTML;
        });

        messageElement.scrollTop = messageElement.scrollHeight;
    }

    function joinRoom(roomName, username) {
        if (isConnected && socket) {
            currentRoom = roomName;
            socket.emit('joinRoom', { room: roomName, username });
            updateRoomButtons();
            displayRoomMessages(roomName);
        } else {
            alert('Not connected to server');
        }
    }

    function leaveRoom(username) {
        if (isConnected && socket && currentRoom) {
            socket.emit('leaveRoom', { room: currentRoom, username });
            currentRoom = null;
            updateRoomButtons();
        }
    }

    function updateRoomButtons() {
        const channelsList = document.getElementById('channelsList');
        if (channelsList) {
            channelsList.innerHTML = '';
            availableRooms.forEach(room => {
                const buttonContainer = document.createElement('div');
                buttonContainer.style.display = 'flex';
                buttonContainer.style.alignItems = 'center';
                buttonContainer.style.gap = '5px';
                buttonContainer.style.marginBottom = '5px';

                const button = document.createElement('button');
                button.textContent = room;
                button.style.flex = '1';
                button.style.fontWeight = currentRoom === room ? 'bold' : 'normal';
                button.style.opacity = currentRoom === room ? '1' : '0.7';
                button.onclick = () => {
                    const username = sessionStorage.getItem('username') || 'Anonymous';
                    if (currentRoom !== room) {
                        if (currentRoom) leaveRoom(username);
                        joinRoom(room, username);
                    }
                };
                buttonContainer.appendChild(button);

                // Add delete button for admins (not for Lobby)
                const userRole = sessionStorage.getItem('userRole');
                if (userRole === 'ADMIN' && room !== 'Lobby') {
                    const deleteBtn = document.createElement('button');
                    deleteBtn.textContent = '🗑️';
                    deleteBtn.style.padding = '5px 8px';
                    deleteBtn.style.cursor = 'pointer';
                    deleteBtn.style.backgroundColor = '#ff4444';
                    deleteBtn.style.color = 'white';
                    deleteBtn.style.border = 'none';
                    deleteBtn.style.borderRadius = '4px';
                    deleteBtn.onclick = async (e) => {
                        e.stopPropagation();
                        if (confirm(`Delete channel "${room}"?`)) {
                            const success = await deleteChannel(room);
                            if (!success) {
                                alert('Failed to delete channel');
                            }
                        }
                    };
                    buttonContainer.appendChild(deleteBtn);
                }

                channelsList.appendChild(buttonContainer);
            });
        }
    }

    function sendMessage(username, message) {
        if (!isConnected || !socket || !currentRoom) {
            if (!currentRoom) {
                alert('Please join a room first');
            } else {
                alert('Not connected to server');
            }
            return false;
        }

        // Anti-flood cooldown check
        const now = Date.now();
        if (now - lastMessageTime < COOLDOWN_MS) {
            const remainingTime = Math.ceil((COOLDOWN_MS - (now - lastMessageTime)) / 1000);
            alert(`Please wait ${remainingTime}s before sending another message`);
            return false;
        }

        lastMessageTime = now;
        socket.emit('message', { room: currentRoom, username, message });
        return true;
    }

    function disconnect() {
        if (currentRoom) {
            leaveRoom(sessionStorage.getItem('username'));
        }
        if (isConnected && socket) {
            socket.disconnect();
            socket = null;
            isConnected = false;
        }
    }

    function handleTypingIndicator(username, room) {
        // Add typing user to current room
        if (!typingUsers.has(room)) {
            typingUsers.set(room, new Set());
        }
        typingUsers.get(room).add(username);

        // Update display if we're in this room
        if (currentRoom === room) {
            updateTypingDisplay();
        }

        // Clear the user after 2 seconds
        if (typingTimeout) {
            clearTimeout(typingTimeout);
        }
        typingTimeout = setTimeout(() => {
            typingUsers.get(room).delete(username);
            if (currentRoom === room) {
                updateTypingDisplay();
            }
        }, 2000);
    }

    function updateTypingDisplay() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (!typingIndicator) return;

        const typingUsersInRoom = typingUsers.get(currentRoom) || new Set();
        if (typingUsersInRoom.size === 0) {
            typingIndicator.textContent = '';
        } else {
            const userList = Array.from(typingUsersInRoom).join(', ');
            const text = typingUsersInRoom.size === 1 ? 'est en train d\'écrire...' : 'sont en train d\'écrire...';
            typingIndicator.textContent = `${userList} ${text}`;
        }
    }

    async function createChannel(channelName) {
        try {
            const response = await fetch(url + '/chat/channels', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`,
                },
                body: JSON.stringify({ name: channelName }),
            });

            if (response.ok) {
                // Channel will be auto-refreshed via channelUpdate event
                return true;
            } else {
                console.error('Failed to create channel:', response.statusText);
                return false;
            }
        } catch (error) {
            console.error('Error creating channel:', error);
            return false;
        }
    }

    async function deleteChannel(channelName) {
        try {
            const response = await fetch(url + `/chat/channels/${encodeURIComponent(channelName)}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`,
                },
            });

            if (response.ok) {
                // Channel will be auto-refreshed via channelUpdate event
                return true;
            } else {
                console.error('Failed to delete channel:', response.statusText);
                return false;
            }
        } catch (error) {
            console.error('Error deleting channel:', error);
            return false;
        }
    }

    function emitTyping() {
        if (isConnected && socket && currentRoom) {
            socket.emit('typing', { 
                room: currentRoom, 
                username: sessionStorage.getItem('username') || 'Anonymous'
            });
        }
    }

    return {
        connect,
        disconnect,
        sendMessage,
        joinRoom,
        leaveRoom,
        updateRoomButtons,
        fetchAvailableRooms,
        getCurrentRoom: () => currentRoom,
        createChannel,
        deleteChannel,
        emitTyping,
    }
}