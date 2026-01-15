const io = require('socket.io-client');
const axios = require('axios');

const SERVER_URL = 'http://localhost:3000';
const socket = io(SERVER_URL, {
    reconnection: false // Disable auto reconnection to avoid confusion
});

let messageCount = 0;
let testPassed = true;
const MAX_TURNS = 6;
let debateStarted = false;
let lastTurnTime = 0;
let latencies = [];

console.log('=== STARTING AUTOMATED SYSTEM TEST ===');

async function testHttp() {
    try {
        const res = await axios.get(SERVER_URL);
        if (res.status === 200 && res.data === 'Agent Debate Server Running') {
            console.log('[PASS] HTTP Server is reachable');
        } else {
            console.error('[FAIL] HTTP Server returned unexpected response:', res.data);
            testPassed = false;
        }

        // Check Health Endpoint
        try {
            const healthRes = await axios.get(`${SERVER_URL}/health`);
            if (healthRes.status === 200 && healthRes.data.status === 'ok') {
                 console.log(`[PASS] Health Check OK (Uptime: ${healthRes.data.uptime.toFixed(2)}s)`);
            } else {
                 console.warn('[WARN] Health Check returned unexpected status');
            }
        } catch (e) {
            console.warn(`[WARN] Health Check Failed: ${e.message}`);
        }

    } catch (err) {
        console.error('[FAIL] HTTP Server Connection Error:', err.message);
        testPassed = false;
    }
}

function testWebSocket() {
    return new Promise((resolve) => {
        socket.on('connect', () => {
            console.log('[PASS] WebSocket Connected');
            
            // Clean slate
            console.log('--- Cleaning state (Stop Debate) ---');
            socket.emit('stop_debate');

            setTimeout(() => {
                console.log('--- Initiating Debate ---');
                debateStarted = true;
                lastTurnTime = Date.now();
                socket.emit('start_debate');
            }, 1000);
        });

        socket.on('connect_error', (err) => {
            console.error('[FAIL] WebSocket Connection Error:', err.message);
            testPassed = false;
            resolve();
        });

        socket.on('debate_status', (data) => {
            console.log(`[INFO] Debate Status: ${data.status}`);
        });

        socket.on('new_message', (msg) => {
            if (!debateStarted) return; // Ignore history messages on connect

            const now = Date.now();
            // Calculate latency if this is a response to our action (approximate for turn-based)
            if (lastTurnTime > 0) {
                const latency = now - lastTurnTime;
                latencies.push(latency);
                console.log(`[PERF] Turn Latency: ${latency}ms`);
            }

            messageCount++;
            console.log(`[MSG #${messageCount}] ${msg.role}: ${msg.content.substring(0, 50)}...`);

            if (messageCount < MAX_TURNS) {
                setTimeout(() => {
                    console.log('>>> Sending next_turn');
                    lastTurnTime = Date.now(); // Record time before sending
                    socket.emit('next_turn');
                }, 1000);
            } else {
                console.log('--- Max turns reached ---');
                socket.emit('stop_debate');
                setTimeout(() => {
                    socket.disconnect();
                    resolve();
                }, 500);
            }
        });
    });
}

async function run() {
    await testHttp();
    await testWebSocket();
    
    console.log('=== TEST SUMMARY ===');
    console.log(`Total Messages: ${messageCount}`);
    
    if (latencies.length > 0) {
        const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
        const maxLatency = Math.max(...latencies);
        console.log(`[PERF] Average Latency: ${avgLatency.toFixed(2)}ms`);
        console.log(`[PERF] Max Latency: ${maxLatency}ms`);
    }

    if (messageCount >= MAX_TURNS) {
        console.log('RESULT: SUCCESS');
    } else {
        console.log('RESULT: FAILURE');
    }
}

run();
