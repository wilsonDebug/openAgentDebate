const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const usersPath = path.join(__dirname, '../data/users.json');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-it';

// Helper: Load Users
const loadUsers = () => {
    if (fs.existsSync(usersPath)) {
        try {
            const data = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
            return data.users || [];
        } catch (err) {
            logger.error("Failed to load users:", err);
            return [];
        }
    }
    return [];
};

// Helper: Save Users
const saveUsers = (users) => {
    try {
        fs.writeFileSync(usersPath, JSON.stringify({ users }, null, 2));
    } catch (err) {
        logger.error("Failed to save users:", err);
    }
};

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *               - email
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid input
 *       409:
 *         description: User already exists
 */
exports.register = async (req, res) => {
    try {
        const { username, password, email, ...otherFields } = req.body;
        
        // Basic Validation
        if (!username || !password || !email) {
            return res.status(400).json({ error: 'Missing required fields: username, password, email' });
        }

        const users = loadUsers();

        // Check duplicates
        if (users.find(u => u.email === email || u.username === username)) {
            return res.status(409).json({ error: 'User already exists' });
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            id: crypto.randomUUID(),
            username,
            email,
            password: hashedPassword,
            ...otherFields,
            registeredAt: new Date().toISOString(),
            role: 'user'
        };

        users.push(newUser);
        saveUsers(users);

        logger.info(`New user registered: ${newUser.username} (${newUser.id})`);
        
        // Return token immediately for auto-login
        const token = jwt.sign({ id: newUser.id, username: newUser.username, role: newUser.role }, JWT_SECRET, { expiresIn: '24h' });

        res.status(201).json({ 
            success: true, 
            userId: newUser.id, 
            token,
            user: { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role }
        });

    } catch (error) {
        logger.error('Registration Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Missing credentials' });
        }

        const users = loadUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

        res.json({
            success: true,
            token,
            user: { id: user.id, username: user.username, email: user.email, role: user.role }
        });

    } catch (error) {
        logger.error('Login Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
exports.logout = (req, res) => {
    // Stateless JWT: Client should discard token.
    // Optional: Add to blacklist if using Redis/DB
    res.json({ success: true, message: 'Logged out successfully' });
};

/**
 * @swagger
 * /api/auth/user/{id}:
 *   delete:
 *     summary: Delete user account
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       403:
 *         description: Unauthorized
 */
exports.deleteUser = (req, res) => {
    try {
        const userId = req.params.id;
        // Check if requester is the user or admin (Middleware should attach user to req)
        if (req.user.id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const users = loadUsers();
        const newUsers = users.filter(u => u.id !== userId);
        
        if (users.length === newUsers.length) {
            return res.status(404).json({ error: 'User not found' });
        }

        saveUsers(newUsers);
        logger.info(`User deleted: ${userId}`);
        res.json({ success: true, message: 'User deleted successfully' });

    } catch (error) {
        logger.error('Delete User Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Middleware to verify JWT
exports.verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied' });

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ error: 'Invalid Token' });
    }
};
