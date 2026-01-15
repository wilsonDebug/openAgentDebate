const io = require('socket.io-client');

const SOCKET_URL = 'http://localhost:3000';
const socket = io(SOCKET_URL);

let judgeFinishedTime = 0;
let proponentStartedTime = 0;

console.log('Connecting to server...');

socket.on('connect', () => {
    console.log('Connected to server');
    
    // Reset debate first
    socket.emit('stop_debate');
    setTimeout(() => {
        console.log('Starting debate...');
        socket.emit('start_debate');
    }, 1000);
});

socket.on('agent_status', (data) => {
    console.log(`[Status] ${data.agent}: ${data.status}`);

    if (data.agent === 'judge' && data.status === 'speaking_complete_waiting') {
        judgeFinishedTime = Date.now();
        console.log(`[Time] Judge finished at ${judgeFinishedTime}`);
        
        // Simulate immediate client response (0ms delay)
        // In real frontend, this happens after TTS finishes + 5s buffer
        console.log('Simulating immediate turn_completed...');
        socket.emit('turn_completed');
    }

    if (data.agent === 'proponent1' && data.status === 'thinking') {
        proponentStartedTime = Date.now();
        console.log(`[Time] Proponent1 started thinking at ${proponentStartedTime}`);
        
        if (judgeFinishedTime > 0) {
            const diff = proponentStartedTime - judgeFinishedTime;
            console.log(`--------------------------------------------------`);
            console.log(`DELAY MEASUREMENT: ${diff}ms`);
            console.log(`(This is pure backend processing time + network latency)`);
            console.log(`--------------------------------------------------`);
            
            socket.emit('stop_debate');
            process.exit(0);
        }
    }
});

socket.on('disconnect', () => {
    console.log('Disconnected');
});
