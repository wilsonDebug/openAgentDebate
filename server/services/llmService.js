const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Ensure log directory exists
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}
const logFile = path.join(logDir, 'llm_api.log');

function logApiCall(type, data) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${type}] ${JSON.stringify(data)}\n`;
    fs.appendFile(logFile, logEntry, (err) => {
        if (err) console.error('Failed to write to log file:', err);
    });
}

/**
 * Call DeepSeek API with retry and error handling
 * @param {Array} messages 
 * @param {Object} options 
 * @returns {Promise<String>}
 */
async function generateResponse(messages, options = {}) {
    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY;
    const apiBase = process.env.API_BASE_URL || 'https://api.deepseek.com';
    const model = process.env.MODEL_NAME || 'deepseek-chat';
    
    if (!apiKey) {
        logApiCall('ERROR', { msg: 'Missing API Key' });
        throw new Error('DEEPSEEK_API_KEY or OPENAI_API_KEY not configured');
    }

    const requestData = {
        model: model,
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 500
    };

    logApiCall('REQUEST', { model: requestData.model, messageCount: messages.length });

    try {
        const response = await axios.post(`${apiBase}/chat/completions`, requestData, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            timeout: 30000
        });

        const content = response.data.choices[0].message.content;
        logApiCall('RESPONSE', { status: response.status, tokens: response.data.usage });
        return content;

    } catch (error) {
        const errorInfo = {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        };
        logApiCall('ERROR', errorInfo);

        if (error.response) {
            if (error.response.status === 401) {
                throw new Error('Invalid API Key. Please check your configuration.');
            } else if (error.response.status === 429) {
                throw new Error('Rate limit exceeded. Please try again later.');
            }
        } else if (error.request) {
            throw new Error(`Network error: No response received from API.`);
        }

        throw error;
    }
}

module.exports = {
    generateResponse
};
