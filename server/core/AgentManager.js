const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

class AgentManager {
    constructor() {
        this.agents = new Map(); // id -> agentInstance
        this.agentConfigs = new Map(); // id -> config
    }

    /**
     * Register a new agent instance
     * @param {string} id - Unique identifier for the agent
     * @param {object} agentInstance - The instantiated agent object
     */
    registerAgent(id, agentInstance) {
        if (this.agents.has(id)) {
            logger.warn(`Agent ${id} is already registered. Overwriting.`);
        }
        this.agents.set(id, agentInstance);
        logger.info(`Agent registered: ${id} (${agentInstance.name})`);
    }

    /**
     * Unregister an agent
     * @param {string} id 
     */
    unregisterAgent(id) {
        if (this.agents.delete(id)) {
            logger.info(`Agent unregistered: ${id}`);
        }
    }

    /**
     * Get an agent by ID
     * @param {string} id 
     * @returns {BaseAgent}
     */
    getAgent(id) {
        return this.agents.get(id);
    }

    /**
     * Get all registered agents
     * @returns {Array<BaseAgent>}
     */
    getAllAgents() {
        return Array.from(this.agents.values());
    }

    /**
     * Load agents dynamically from a directory
     * @param {string} directoryPath 
     */
    loadAgentsFromDirectory(directoryPath) {
        // This is a placeholder for dynamic loading logic
        // In a real implementation, this would scan .js/.json files and instantiate agents
        logger.info(`Scanning directory for agents: ${directoryPath}`);
    }

    /**
     * Helper to initialize standard debate agents
     * @param {object} debateConfig 
     * @param {number} teamSize - Number of agents per side (default: 3)
     */
    initializeStandardAgents(debateConfig, teamSize = 3) {
        const ProponentAgent = require('../../agents/ProponentAgent');
        const OpponentAgent = require('../../agents/OpponentAgent');
        const JudgeAgent = require('../../agents/JudgeAgent');
        const ObserverAgent = require('../../agents/ObserverAgent');

        // Clear existing agents
        this.agents.clear();

        const propNames = ['Alex', 'Emma', 'Max', 'Sophia', 'Lucas'];
        const oppNames = ['Sam', 'Lily', 'Sarah', 'Oliver', 'Chloe'];

        // Create Proponents
        for (let i = 1; i <= teamSize; i++) {
            const id = `proponent${i}`;
            const name = propNames[i-1] || `Proponent${i}`;
            this.registerAgent(id, new ProponentAgent({
                ...debateConfig.agents.proponent,
                name: name,
                id: id
            }));
        }

        // Create Opponents
        for (let i = 1; i <= teamSize; i++) {
            const id = `opponent${i}`;
            const name = oppNames[i-1] || `Opponent${i}`;
            this.registerAgent(id, new OpponentAgent({
                ...debateConfig.agents.opponent,
                name: name,
                id: id
            }));
        }

        this.registerAgent('judge', new JudgeAgent(debateConfig.agents.judge));
        if (debateConfig.agents.observer) {
            this.registerAgent('observer', new ObserverAgent(debateConfig.agents.observer));
        }
    }
}

module.exports = new AgentManager();
