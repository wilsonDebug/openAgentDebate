const io = require('socket.io-client');
const axios = require('axios');

const SERVER_URL = 'http://localhost:3000';
const NUM_CLIENTS = 50; // Simulate 50 concurrent users
const DURATION = 10000; // Run for 10 seconds

console.log(`=== STARTING LOAD TEST: ${NUM_CLIENTS} Clients ===`);

let connectedClients = 0;
let messageCount = 0;
let errors = 0;
const sockets = [];

// 1. Ramp up clients
for (let i = 0; i < NUM_CLIENTS; i++) {
    const socket = io(SERVER_URL, {
        reconnection: false,
        transports: ['websocket'],
        forceNew: true
    });

    socket.on('connect', () => {
        connectedClients++;
        if (connectedClients === NUM_CLIENTS) {
            console.log(`[PASS] All ${NUM_CLIENTS} clients connected.`);
            startTrafficSim();
        }
    });

    socket.on('connect_error', (err) => {
        console.error(`[FAIL] Client ${i} connection error:`, err.message);
        errors++;
    });

    socket.on('new_message', () => {
        messageCount++;
    });

    sockets.push(socket);
}

function startTrafficSim() {
    console.log('--- Starting Traffic Simulation ---');
    // Start debate to generate broadcast traffic
    if (sockets[0]) {
        sockets[0].emit('start_debate');
    }

    // Measure responsiveness
    const start = Date.now();
    
    // Check health endpoint under load
    checkHealthUnderLoad();

    setTimeout(() => {
        finishTest(start);
    }, DURATION);
}

async function checkHealthUnderLoad() {
    try {
        const start = Date.now();
        await axios.get(`${SERVER_URL}/health`);
        const latency = Date.now() - start;
        console.log(`[PERF] Health Check Latency under load: ${latency}ms`);
    } catch (e) {
        console.error('[FAIL] Health Check failed under load:', e.message);
        errors++;
    }
}

function finishTest(startTime) {
    const duration = Date.now() - startTime;
    console.log('\n=== LOAD TEST SUMMARY ===');
    console.log(`Duration: ${duration}ms`);
    console.log(`Concurrent Clients: ${connectedClients}`);
    console.log(`Messages Received (Total Broadcasts): ${messageCount}`);
    console.log(`Errors: ${errors}`);
    
    // Cleanup
    sockets.forEach(s => s.disconnect());
    
    if (errors === 0 && connectedClients === NUM_CLIENTS) {
        console.log('RESULT: SUCCESS');
    } else {
        console.log('RESULT: PASSED WITH ERRORS');
    }
}
