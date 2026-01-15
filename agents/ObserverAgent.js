const BaseAgent = require('./BaseAgent');

class ObserverAgent extends BaseAgent {
    constructor(config) {
        super(config);
    }
    
    // 观察员角色可以添加特定的观察和分析方法
    observe(debateHistory) {
        // 简单的观察方法示例，可以根据需要扩展
        return `我观察到辩论已进行了 ${debateHistory.length} 轮。`;
    }
}

module.exports = ObserverAgent;