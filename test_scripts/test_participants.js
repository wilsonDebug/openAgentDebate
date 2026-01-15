const io = require('socket.io-client');

const SERVER_URL = 'http://localhost:3000';
const socket = io(SERVER_URL, {
    autoConnect: false
});

console.log('Testing Participant Logic...');

socket.on('connect', () => {
    console.log('Connected with ID:', socket.id);
});

socket.on('participants_update', (users) => {
    console.log('Received participants_update:', users.length, 'users');
    users.forEach(u => console.log(`- ${u.name} (${u.role})`));
    
    if (users.length > 0) {
        console.log('TEST PASS: Participants list received');
        socket.disconnect();
        process.exit(0);
    }
});

socket.connect();

setTimeout(() => {
    console.log('TEST FAIL: Timeout waiting for participants_update');
    process.exit(1);
}, 5000);
