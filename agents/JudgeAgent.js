const BaseAgent = require('./BaseAgent');

class JudgeAgent extends BaseAgent {
    constructor(config) {
        super(config);
    }

    async summarize(history) {
        const messages = [
            { role: "system", content: `You are the Judge. Summarize the debate so far and highlight key points from both sides. Keep it concise.` },
            ...history
        ];
        try {
            return await this.callLLM(messages);
        } catch (error) {
            return "[Mock Judge] Both sides have made interesting points. The debate continues.";
        }
    }

    async declareWinner(history) {
        const messages = [
            { role: "system", content: `You are the Judge. Based on the debate history, declare a winner and explain why based on logic and evidence. Format: "Winner: [Role], Reason: [Reason]"` },
            ...history
        ];
        try {
            return await this.callLLM(messages);
        } catch (error) {
            return "[Mock Judge] It's a tie!";
        }
    }
}

module.exports = JudgeAgent;
