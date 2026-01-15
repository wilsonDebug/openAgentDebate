const ProponentAgent = require('../../agents/ProponentAgent');
const assert = require('assert');
require('dotenv').config({ path: '../../.env' });

async function testAgent() {
    console.log('Testing Agent Logic...');
    
    const agent = new ProponentAgent({
        name: "TestBot",
        role: "Tester",
        stance: "Neutral",
        personality: "Logical",
        initial_prompt: "You are a test bot. Say 'Hello World'."
    });

    try {
        const response = await agent.speak();
        console.log('Agent Response:', response);
        assert.ok(response && response.length > 0, "Response should not be empty");
        console.log('Test Passed!');
    } catch (error) {
        console.error('Test Failed:', error);
    }
}

testAgent();
