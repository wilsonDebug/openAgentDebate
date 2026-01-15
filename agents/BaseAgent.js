const { generateResponse } = require('../server/services/llmService');

class BaseAgent {
    constructor(config) {
        this.name = config.name;
        this.role = config.role;
        this.stance = config.stance;
        this.personality = config.personality;
        this.systemPrompt = config.initial_prompt;
        this.memory = []; // Stores conversation history
    }

    /**
     * Update agent's memory with new messages
     * @param {Array} messages - Array of message objects {role, content}
     */
    updateMemory(messages) {
        this.memory = messages;
    }

    /**
     * Generate a response based on the current memory and context
     * @param {String} context - Additional context if needed
     * @returns {Promise<String>} - The agent's response
     */
    async speak(context = "") {
        const messages = [
            { role: "system", content: `You are ${this.name}. Role: ${this.role}. Stance: ${this.stance}. Personality: ${this.personality}. ${this.systemPrompt}` },
            ...this.memory
        ];

        if (context) {
            messages.push({ role: "system", content: context });
        }

        try {
            return await this.callLLM(messages);
        } catch (error) {
            console.error(`${this.name} failed to generate response:`, error.message);
            return this.getFallbackResponse();
        }
    }

    /**
     * Call the LLM API (DeepSeek or compatible)
     * @param {Array} messages 
     * @returns {Promise<String>}
     */
    async callLLM(messages) {
        return await generateResponse(messages);
    }

    getFallbackResponse() {
        return `[Mock Response] I am ${this.name}. I firmly believe in my stance: ${this.stance}. (API Key missing or error)`;
    }
}

module.exports = BaseAgent;
