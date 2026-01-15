const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '../.env', override: true });
const logger = require('./utils/logger');
const agentManager = require('./core/AgentManager');

// Validate API Key on Startup
const apiKey = process.env.DEEPSEEK_API_KEY;
if (!apiKey) {
    logger.error('CRITICAL: DEEPSEEK_API_KEY is missing from environment variables!');
} else {
    const maskedKey = apiKey.substring(0, 3) + '****' + apiKey.substring(apiKey.length - 4);
    logger.info(`API Key loaded: ${maskedKey}`);
}

const ProponentAgent = require('../agents/ProponentAgent');
const OpponentAgent = require('../agents/OpponentAgent');
const JudgeAgent = require('../agents/JudgeAgent');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const authRoutes = require('./routes/authRoutes');
const specRoutes = require('./routes/specRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// OpenAPI Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/specs', specRoutes);

// Prometheus Metrics
const promClient = require('prom-client');
const collectDefaultMetrics = promClient.collectDefaultMetrics;
collectDefaultMetrics({ timeout: 5000 });

/**
 * Metrics Endpoint
 * Exposes Prometheus metrics for scraping
 */
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', promClient.register.contentType);
    res.end(await promClient.register.metrics());
});

/**
 * Health Check Endpoint
 * Used by Docker and Load Balancers
 */
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
    logger.info('Root endpoint accessed');
    res.send('Agent Debate Server Running');
});

// Load Config
const configPath = path.join(__dirname, '../config/debate_config.json');
const debateConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// Initialize Standard Agents
const teamSize = debateConfig.teamSize || 3;
agentManager.initializeStandardAgents(debateConfig, teamSize);

// Persistence Path
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}
const historyPath = path.join(dataDir, 'history.json');
const usersPath = path.join(dataDir, 'users.json');

// State
let agents = {};
let history = [];
let users = [];
let isDebating = false;
let connectedUsers = [];
let autoRotateInterval = null; // 添加自动轮换定时器
const SPEAK_INTERVAL = 3000; // 3秒间隔 (用户要求)
const PHASE_PREP_TIME = 5000; // 5秒准备时间
const MAX_ROUNDS = 3; // 最大轮次
let currentFlowIndex = -1;
let currentRound = 0;
let currentTurn = null;
let lastTurnStateChangeTime = 0; // Timestamp of last state change
let turnWatchdogInterval = null;

function getOrdinal(n) {
    const map = {1:'一', 2:'二', 3:'三', 4:'四', 5:'五'};
    return map[n] || n;
}

function generateDebateFlow(teamSize, topic) {
    const flow = [
        // 0. 裁判开场
        { role: 'judge', stage: 'opening', context: `The topic is: "${topic}". Please introduce the topic and the rules. 说明这是正规辩论赛，共${teamSize}轮。`, label: '裁判开场' }
    ];

    for (let i = 1; i <= teamSize; i++) {
        let stage = 'free_debate';
        let pLabel = `正方${getOrdinal(i)}辩发言`;
        let oLabel = `反方${getOrdinal(i)}辩发言`;
        let pContext = `正方${getOrdinal(i)}辩发言。`;
        let oContext = `反方${getOrdinal(i)}辩发言。`;

        if (i === 1) {
            stage = 'constructive';
            pLabel = '正方一辩立论';
            oLabel = '反方一辩立论';
            pContext += '请进行立论（Constructive Speech）。';
            oContext += '请进行立论（Constructive Speech）。';
        } else if (i === teamSize) {
            stage = 'closing';
            pLabel = `正方${getOrdinal(i)}辩总结`;
            oLabel = `反方${getOrdinal(i)}辩总结`;
            pContext += '请进行总结陈词（Closing Statement）。';
            oContext += '请进行总结陈词（Closing Statement）。';
        } else {
            stage = 'rebuttal';
            pLabel = `正方${getOrdinal(i)}辩驳论`;
            oLabel = `反方${getOrdinal(i)}辩驳论`;
            pContext += '请进行驳论（Rebuttal）。';
            oContext += '请进行驳论（Rebuttal）。';
        }

        // Standard Order: P -> O
        flow.push({ role: `proponent${i}`, stage, context: pContext, label: pLabel });
        flow.push({ role: `opponent${i}`, stage, context: oContext, label: oLabel });
    }

    // 5. 裁判结语
    flow.push({ role: 'judge', stage: 'end', context: 'Closing remarks and winner declaration. 请判定胜负并简评。', label: '裁判结语' });
    
    return flow;
}

const DEBATE_FLOW = generateDebateFlow(teamSize, debateConfig.topic || "AI Development");

const PDFDocument = require('pdfkit');
const crypto = require('crypto');

// Load Users if exists
if (fs.existsSync(usersPath)) {
    try {
        const data = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
        users = data.users || [];
    } catch (err) {
        console.error("Failed to load users:", err);
    }
}

function saveUsers() {
    try {
        fs.writeFileSync(usersPath, JSON.stringify({ users }, null, 2));
    } catch (err) {
        console.error("Failed to save users:", err);
    }
}

    // Old Registration Endpoint (Deprecated, kept for compatibility if needed, or remove)
    // app.post('/api/register', ...) - Removed in favor of /api/auth/register


// Health & User List Endpoint
app.get('/api/users', (req, res) => {
    res.json({
        timestamp: new Date().toISOString(),
        count: connectedUsers.length,
        users: connectedUsers
    });
});

// Table Calculation & Spec Sheet Generation Endpoint
app.post('/api/generate-table-spec', (req, res) => {
    const { numPeople, shape } = req.body;
    
    // Calculation Logic
    // Constants
    const PERSONAL_SPACE = 20; 
    const PER_PERSON_ARC = 80; // cm for non-round
    const PER_PERSON_ARC_ROUND = 10; // cm for round
    
    let dimensions = {};
    let recText = "";
    let splitInfo = null;

    if (shape === 'round') {
        const MAX_PER_TABLE = 10;
        const numTables = Math.ceil(numPeople / MAX_PER_TABLE);
        
        // Distribution Logic: Balanced
        const baseCount = Math.floor(numPeople / numTables);
        const remainder = numPeople % numTables;
        
        let tablesConfig = [];
        for (let i = 0; i < numTables; i++) {
            tablesConfig.push(baseCount + (i < remainder ? 1 : 0));
        }

        // Calculate size for the largest table
        const maxPeopleInTable = Math.max(...tablesConfig);
        const circumference = maxPeopleInTable * PER_PERSON_ARC_ROUND;
        const diameter = circumference / Math.PI;
        
        dimensions = { type: 'Round', diameter: (diameter/100).toFixed(2) + ' m', circumference: (circumference/100).toFixed(2) + ' m' };
        
        if (numTables > 1) {
             recText = `${numTables} Tables (Dia: ${dimensions.diameter} each)`;
             splitInfo = `Tables: ${tablesConfig.join(' + ')} pax`;
        } else {
             recText = `Recommended Diameter: ${dimensions.diameter}`;
        }
        
    } else if (shape === 'rectangular') {
        // Long edge = (N/2) * 60 + 10
        // We assume width is standard 1.2m for meeting tables or proportional?
        // Let's use standard width 120cm for small groups, 140cm for larger.
        const lengthCm = (Math.ceil(numPeople / 2) * 60) + 10;
        const widthCm = numPeople > 10 ? 140 : 120;
        dimensions = { type: 'Rectangular', length: (lengthCm/100).toFixed(2) + ' m', width: (widthCm/100).toFixed(2) + ' m' };
        recText = `Recommended Size: ${dimensions.length} x ${dimensions.width}`;
    } else if (shape === 'oval') {
        // Weighted average (simplified for demo: Round Diameter as length, Width as 60% of length)
        // Or using stadium shape approximation.
        // Let's use the average of Round Diameter and Rect Length for the major axis.
        const circDia = (numPeople * PER_PERSON_ARC) / Math.PI;
        const rectLen = (Math.ceil(numPeople / 2) * 60) + 10;
        const majorAxis = (circDia + rectLen) / 2;
        const minorAxis = majorAxis * 0.6; // Aspect ratio
        dimensions = { type: 'Oval', majorAxis: (majorAxis/100).toFixed(2) + ' m', minorAxis: (minorAxis/100).toFixed(2) + ' m' };
        recText = `Recommended Dimensions: ${dimensions.majorAxis} x ${dimensions.minorAxis}`;
    }

    // Compliance Check (Mock)
    const isCompliant = numPeople <= 30; // ANSI/BIFMA mock
    const complianceText = isCompliant ? "COMPLIANT (ANSI/BIFMA)" : "NON-COMPLIANT (Review Required)";
    const comfortRating = numPeople < 10 ? 'A' : (numPeople < 20 ? 'B' : 'C');

    // Generate PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=table_spec_${shape}_${numPeople}.pdf`);

    doc.pipe(res);

    doc.fontSize(20).text('Meeting Table Specification Sheet', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Configuration ID: ${Math.random().toString(36).substring(7).toUpperCase()}`);
    doc.moveDown();
    
    doc.fontSize(16).text('Requirements Analysis');
    doc.fontSize(12).text(`- Number of Participants: ${numPeople}`);
    doc.text(`- Selected Shape: ${shape.charAt(0).toUpperCase() + shape.slice(1)}`);
    doc.text(`- Space Standard: ${shape === 'round' ? '10cm Arc (Miniature)' : '>20cm radius per person'}`);
    if (splitInfo) {
        doc.fillColor('#2196F3').text(`- Split Configuration: ${splitInfo}`);
        doc.fillColor('black');
    }
    doc.moveDown();

    doc.fontSize(16).text('Recommended Specifications');
    doc.fontSize(12).text(`- Dimensions: ${recText}`);
    Object.keys(dimensions).forEach(key => {
        if (key !== 'type') {
             doc.text(`- ${key.charAt(0).toUpperCase() + key.slice(1)}: ${dimensions[key]}`);
        }
    });
    doc.moveDown();

    doc.fontSize(16).text('Validation & Compliance');
    doc.fillColor(isCompliant ? 'green' : 'red').text(`- Status: ${complianceText}`);
    doc.fillColor('black').text(`- Ergonomic Rating: ${comfortRating}`);
    doc.text(`- Note: ${numPeople > 20 ? 'Consider active ventilation for this density.' : 'Standard room ventilation sufficient.'}`);
    
    doc.moveDown(2);
    doc.fontSize(10).text('Generated by OpenAgents DevOps Architect System', { align: 'center', color: 'grey' });

    doc.end();
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:3001", "http://localhost:3002", "http://localhost:5173"], 
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Load History if exists
if (fs.existsSync(historyPath)) {
    try {
        const data = JSON.parse(fs.readFileSync(historyPath, 'utf8'));
        history = data.history || [];
        isDebating = data.isDebating || false;
        // Agents are already initialized by manager
    } catch (err) {
        console.error("Failed to load history:", err);
    }
}

function saveHistory() {
    try {
        fs.writeFileSync(historyPath, JSON.stringify({ history, isDebating }, null, 2));
    } catch (err) {
        console.error("Failed to save history:", err);
    }
}

function initializeAgents() {
    // Re-initialize if needed, or just reset state
    // In this dynamic model, agents persist in the manager. 
    // We might want to reset their memory though.
    const agents = agentManager.getAllAgents();
    agents.forEach(agent => {
        if (agent.updateMemory) {
            agent.updateMemory([]);
        }
    });

    history = [];
    isDebating = true;
    currentFlowIndex = -1; // Reset flow
    currentTurn = null;
    
    // 清除之前的自动轮换定时器
    stopAutoRotation();
    
    saveHistory();
}

io.on('connection', (socket) => {
    const clientIp = socket.handshake.address;
    const connectTime = new Date().toISOString();
    console.log(`[${connectTime}] New Connection: ${socket.id} from ${clientIp}`);

    // Add to connected users with detailed info
    const user = {
        id: socket.id,
        name: `Guest ${socket.id.substring(0, 4)}`,
        role: 'Observer',
        status: 'online',
        isAgent: false,
        connectedAt: connectTime,
        joinedAt: null, // Initialize as null
        hasJoined: false, // Track if user explicitly joined
        ip: clientIp
    };
    connectedUsers.push(user);

    // Broadcast updated participant list
    io.emit('participants_update', connectedUsers);

    // Send current state to new user
    socket.emit('debate_status', { status: isDebating ? 'running' : 'idle' });
    
    // Send history
    history.forEach(msg => {
        socket.emit('new_message', msg);
    });

    socket.on('join_debate', () => {
        const user = connectedUsers.find(u => u.id === socket.id);
        if (user) {
            user.hasJoined = true;
            user.joinedAt = new Date().toISOString();
            io.emit('participants_update', connectedUsers);
            io.emit('user_joined', user); // Notify all clients
            
            // Send system message
            const sysMsg = {
                role: 'System',
                name: 'System',
                content: `${user.name} has joined the debate room!`,
                timestamp: user.joinedAt
            };
            io.emit('new_message', sysMsg);
        }
    });

    socket.on('start_debate', async () => {
        console.log('Starting debate...');
        initializeAgents();
        io.emit('debate_status', { status: 'running' });
        
        // Immediate feedback: System message
        const startMsg = {
            role: 'System',
            name: 'System',
            content: '辩论正式开始！裁判正在准备开场陈词...',
            timestamp: new Date().toISOString()
        };
        io.emit('new_message', startMsg);
        
        // Start the flow
        startAutoRotation(); // Actually starts watchdog
        // Use setImmediate or process.nextTick is not needed since nextTurn is async, 
        // but calling it directly is fine. It will emit 'thinking' status quickly.
        nextTurn();
    });

    socket.on('next_turn', async () => {
        if (!isDebating) return;
        
        // 手动触发下一轮，使用我们的自动轮换逻辑
        if (!currentTurn) { // 只有在没有当前发言者时才允许手动触发
            await nextTurn();
        }
    });

    socket.on('turn_completed', async () => {
        if (!isDebating) return;
        
        console.log(`[Flow] Client ${socket.id} reported turn completion at ${Date.now()}`);
        
        // Only proceed if there is an active turn to complete
        // This prevents race conditions where multiple clients report completion simultaneously
        if (currentTurn) {
             io.emit('agent_status', { agent: currentTurn, status: 'idle' });
             currentTurn = null;
             
             // Trigger next turn only once
             await nextTurn();
        } else {
             console.log(`[Flow] Turn already completed, ignoring request from ${socket.id}`);
        }
    });

    socket.on('stop_debate', () => {
        isDebating = false;
        currentTurn = null; // 清除当前发言者状态
        stopAutoRotation(); // 停止自动轮换
        saveHistory();
        io.emit('debate_status', { status: 'stopped' });
    });

    socket.on('clear_messages', () => {
        // 完全清空所有辩论内容
        console.log('清空所有辩论内容...');
        
        // 清空历史记录
        history = [];
        
        // 重置所有状态
        isDebating = false;
        currentTurn = null;
        currentFlowIndex = -1;
        
        // 停止自动轮换
        stopAutoRotation();
        
        // 重置agent状态
        const agents = agentManager.getAllAgents();
        agents.forEach(agent => {
            if (agent.updateMemory) {
                agent.updateMemory([]);
            }
        });
        
        // 保存空历史
        saveHistory();
        
        // 向所有客户端广播清空消息
        io.emit('messages_cleared');
        io.emit('debate_status', { status: 'idle' });
        
        console.log('辩论内容已完全清空，已重新开始');
    });

    socket.on('user_message', (msg) => {
        console.log(`[Message] ${msg.name}: ${msg.content}`);
        history.push(msg);
        saveHistory();
        // Broadcast to everyone EXCEPT sender (sender adds it locally)
        socket.broadcast.emit('new_message', msg);
    });

    socket.on('user_logout', () => {
        console.log(`[${new Date().toISOString()}] User Logout Request: ${socket.id}`);
        // Logic to handle logout explicitly if needed (e.g. invalidating token)
        // For socket, disconnecting is the main action
        socket.disconnect(true);
    });

    socket.on('disconnect', () => {
        console.log(`[${new Date().toISOString()}] User Disconnected: ${socket.id}`);
        connectedUsers = connectedUsers.filter(u => u.id !== socket.id);
        io.emit('participants_update', connectedUsers);
    });
});

// 自动轮换发言机制
function startAutoRotation() {
    // Deprecated: Old timer-based rotation. 
    // New logic uses Turn Watchdog instead.
    startTurnWatchdog();
}

function startTurnWatchdog() {
    if (turnWatchdogInterval) clearInterval(turnWatchdogInterval);
    
    console.log('[Watchdog] Starting Turn Watchdog...');
    turnWatchdogInterval = setInterval(async () => {
        if (!isDebating) return;

        // Check if we are stuck in a state for too long
        if (currentTurn) {
            // Check agent status if possible, but here we track time since last state change
            // We need to know if the agent is currently "speaking_complete_waiting"
            // However, `currentTurn` is just a string (ID).
            // We rely on `lastTurnStateChangeTime`.
            
            const now = Date.now();
            const elapsed = now - lastTurnStateChangeTime;
            const WATCHDOG_TIMEOUT = 240000; // 4 minutes (Allow for 3 min turn + buffer)
            
            if (elapsed > WATCHDOG_TIMEOUT) {
                logger.warn(`[Watchdog] Turn stuck for ${currentTurn} (> ${WATCHDOG_TIMEOUT}ms). Forcing next turn.`);
                
                // Force reset
                io.emit('agent_status', { agent: currentTurn, status: 'idle' });
                currentTurn = null;
                await nextTurn();
            }
        }
    }, 5000); // Check every 5 seconds
}

// 下一轮发言
async function nextTurn() {
    if (!isDebating) return;
    
    // Update timestamp
    lastTurnStateChangeTime = Date.now();
    
    currentFlowIndex++;
    
    if (currentFlowIndex >= DEBATE_FLOW.length) {
        // End of debate flow
        finishDebate();
        return;
    }
    
    const step = DEBATE_FLOW[currentFlowIndex];
    currentTurn = step.role;
    
    // Calculate round based on stage
    if (step.stage === 'opening') currentRound = 0;
    else if (step.stage === 'constructive') currentRound = 1;
    else if (step.stage === 'rebuttal') currentRound = 2;
    else if (step.stage === 'free_debate') currentRound = 3;
    else if (step.stage === 'closing') currentRound = 4;
    else if (step.stage === 'end') currentRound = 5;
    
    // Notify frontend of phase change
    io.emit('debate_status', {  
        status: 'running', 
        currentTurn: step.role,
        round: currentRound,
        phase: step.label
    });
    
    // System message for phase start
    const phaseMsg = {
        role: 'System',
        name: 'System',
        content: `进入阶段：${step.label}`,
        timestamp: new Date().toISOString()
    };
    history.push(phaseMsg);
    saveHistory();
    io.emit('new_message', phaseMsg);
    
    // Execute turn
    await processTurn(step.role, step.context);
}

function finishDebate() {
    isDebating = false;
    io.emit('debate_status', { status: 'ended' });
    
    const summaryMessage = {
        role: 'System',
        name: 'System',
        content: `辩论结束。感谢各位的精彩发言。`,
        timestamp: new Date().toISOString()
    };
    history.push(summaryMessage);
    saveHistory();
    io.emit('new_message', summaryMessage);
    
    stopAutoRotation();
}


// 停止自动轮换
function stopAutoRotation() {
    if (turnWatchdogInterval) {
        clearInterval(turnWatchdogInterval);
        turnWatchdogInterval = null;
    }
    if (autoRotateInterval) {
        clearInterval(autoRotateInterval);
        autoRotateInterval = null;
    }
}

async function processTurn(agentKey, context) {
    // Fetch agent from manager
    const agent = agentManager.getAgent(agentKey);
    if (!agent) {
        logger.error(`Agent not found: ${agentKey}`);
        currentTurn = null; // 清除当前发言者状态
        return;
    }

    io.emit('agent_status', { agent: agentKey, status: 'thinking' });

    const llmHistory = history.map(h => ({
        role: h.role === 'Proponent' || h.role === 'Opponent' || h.role === 'Judge' ? 'assistant' : 'user',
        content: h.content 
    }));
    agent.updateMemory(llmHistory);

    try {
        // Latency Feedback (OpenSpec)
        const thinkingInterval = setInterval(() => {
            io.emit('agent_status', { agent: agentKey, status: 'thinking' }); // Keep status active
            // Optionally send a system tick if needed, but status refresh is enough for now
        }, 5000);

        // 身份播报 - 每个agent在发言前必须播报自己的身份
        const identityAnnouncement = `我是${agent.name}，担任${agent.role}角色。现在开始我的发言：`;
        
        // 准备发言内容：身份播报 + 正式内容
        const fullContext = `${identityAnnouncement}\n\n${context}`;
        
        const startTime = Date.now();
        
        // Timeout Promise Wrapper
        const TIMEOUT_MS = 30000; // 30s Timeout (OpenSpec)
        const speakPromise = agent.speak(fullContext);
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('LLM Generation Timeout')), TIMEOUT_MS)
        );
        
        let content;
        try {
            content = await Promise.race([speakPromise, timeoutPromise]);
        } catch (error) {
            if (error.message === 'LLM Generation Timeout') {
                logger.warn(`Agent ${agentKey} timed out after ${TIMEOUT_MS}ms. Using fallback.`);
                content = "（思考时间过长，暂时跳过）...";
            } else {
                throw error;
            }
        }
        
        clearInterval(thinkingInterval);
        
        const duration = Date.now() - startTime;
        logger.info(`Agent ${agentKey} generated content in ${duration}ms`);
        
        const message = {
            role: agent.role,
            name: agent.name,
            content: content,
            timestamp: new Date().toISOString()
        };

        history.push(message);
        saveHistory();
        io.emit('new_message', message);
        
        // Broadcast speaking status (for frontend highligher/TTS)
        io.emit('agent_status', { agent: agentKey, status: 'speaking' });
        
        // 发言结束后清除当前发言者状态，等待前端播放完毕的信号
        // 不再使用 setTimeout 自动轮转
        io.emit('agent_status', { agent: agentKey, status: 'speaking_complete_waiting' });
        
        // Update timestamp for watchdog
        lastTurnStateChangeTime = Date.now();
        
        // Note: currentTurn remains set until client confirms completion
    } catch (err) {
        logger.error(`Error in processTurn for ${agentKey}:`, err);
        io.emit('agent_status', { agent: agentKey, status: 'error' });
        currentTurn = null; 
        // On error, maybe we should auto-skip? For now, let's just log.
    }
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});
