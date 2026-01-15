# 项目说明文档：OpenAgentDebate

根据 [飞书云文档建议结构](https://zcn578cq7iva.feishu.cn/wiki/CkT1w2a3LiR1ZdkQQ7KcDYnYnih?from=from_copylink) 编制。

## 1. 项目概述

### 项目名称
**OpenAgentDebate** (Agent Debate Demo)

### Network ID
`open-agent-debate-net-v1`
*(已配置于 `config/debate_config.json`)*

### 一句话简介
一个基于大语言模型（LLM）的多智能体3D虚拟辩论系统，实现正反双方与裁判在沉浸式环境中的实时自动化辩论。

### 目标用户/使用场景
*   **AI研究人员与开发者**：观察和分析多Agent在复杂对抗场景下的交互模式、逻辑一致性及幻觉问题。
*   **教育工作者**：用于展示辩论技巧、逻辑构建以及不同观点碰撞的教学演示工具。
*   **科技爱好者**：体验AI生成的实时、有声、可视化的辩论内容，探索AI在即兴发言方面的能力。

---

## 2. 技术架构

### 技术栈
*   **后端**: Node.js, Express, Socket.IO
*   **前端**: React, Three.js (@react-three/fiber), Vite
*   **AI核心**: DeepSeek API (LLM)
*   **通信**: WebSocket (实时状态同步)
*   **基础设施**: Docker, Prometheus (监控)

### Agent Network 设计思路
本项目采用**中心化协调（Centralized Orchestration）**模式。
*   **Server (Orchestrator)**: `server/index.js` 和 `AgentManager` 负责维护全局状态（轮次、当前发言者、历史记录）。
*   **Agents**: 作为独立的逻辑单元运行在服务端，通过 `BaseAgent` 接口与 LLM 交互。
*   **Clients**: 前端作为纯展示层（View），接收状态更新并渲染3D动画和播放语音。

### 系统架构图

```mermaid
graph TD
    User[用户/浏览器] -->|WebSocket/HTTP| Server[后端服务器 (Node.js)]
    
    subgraph "Server Logic"
        Server --> Auth[认证模块]
        Server --> SocketMgr[Socket管理器]
        Server --> FlowCtrl[辩论流程控制器]
        
        FlowCtrl --> AgentMgr[Agent管理器]
        
        AgentMgr --> Judge[裁判 Agent]
        AgentMgr --> Proponent[正方 Agents (x3)]
        AgentMgr --> Opponent[反方 Agents (x3)]
        AgentMgr --> Observer[观察员 Agent]
    end
    
    subgraph "External Services"
        Judge -->|API Call| LLM[DeepSeek LLM API]
        Proponent -->|API Call| LLM
        Opponent -->|API Call| LLM
    end
    
    SocketMgr -->|State Sync| Frontend[前端 (React + Three.js)]
    Frontend -->|Visuals| 3DScene[3D 场景]
    Frontend -->|Audio| TTS[语音合成]
```

---

## 3. 智能体设计

所有 Agent 均继承自 `BaseAgent` 类，确保接口统一。

### 3.1 角色与功能

#### 正方 (Proponent)
*   **数量**: 3名 (Alex, Emma, Max)
*   **功能**: 基于设定的立场（支持论题），结合历史辩论记录，生成支持性观点。
*   **实现**: `server/agents/ProponentAgent.js`
*   **Prompt策略**: 强调逻辑性、数据支持和积极态度。

#### 反方 (Opponent)
*   **数量**: 3名 (Sam, Lily, Sarah)
*   **功能**: 针对正方观点进行反驳，提出质疑和潜在风险。
*   **实现**: `server/agents/OpponentAgent.js`
*   **Prompt策略**: 强调批判性思维、伦理考量和风险分析。

#### 裁判 (Judge)
*   **数量**: 1名 (Justice)
*   **功能**: 
    1.  **开场**: 设定辩论规则和背景。
    2.  **控场**: 判定每一轮的胜负趋势（内部逻辑）。
    3.  **总结**: 在辩论结束时进行总结陈词并判定最终获胜方。
*   **实现**: `server/agents/JudgeAgent.js`

### 3.2 协作机制
*   **轮次控制**: 并非自由乱序发言，而是由 Server 端的 `DebateFlow` 严格控制（正方 -> 反方 -> 下一轮 -> ... -> 裁判总结）。
*   **上下文共享**: 所有 Agent 共享一份全局的 `history`（对话历史），在调用 LLM 时会将最近的 N 条记录作为 Context 传入，确保反驳具有针对性。

---

## 4. 协作场景与创新点

### 协作场景：结构化辩论赛
模拟标准的辩论赛流程：
1.  **立论阶段**: 双方一辩阐述核心观点。
2.  **攻辩阶段**: 双方二辩、三辩针对对方漏洞进行互相诘问。
3.  **总结阶段**: 双方代表总结，最后由裁判进行裁决。

### 创新点
1.  **3D沉浸式可视化**: 不同于传统的文本聊天室，本项目构建了一个完整的3D谈判桌场景，Agent 有对应的虚拟形象（Avatar），发言时有跳动、光效等动画反馈。
2.  **实时语音流 (TTS)**: 集成浏览器语音合成或云端TTS，让辩论"有声有色"，增强临场感。
3.  **动态视角跟随**: 摄像机自动聚焦当前发言者，模拟导播视角。
4.  **容错与自动重连**: 前端实现了针对 Agent 连接状态的自动检测与重连机制（如 `AgentConnectionStatus` 组件所示），确保演示过程不因网络波动中断。

---

## 5. 实际应用价值

### 解决的问题
*   **LLM 评估**: 提供了一个直观的平台来评估 LLM 在长上下文、逻辑对抗方面的表现。
*   **数据生成**: 自动化生成高质量、结构化的辩论对话数据，可用于训练更擅长逻辑推理的模型。
*   **交互体验**: 探索了 "Spatial AI"（空间化AI）的可能性，即 AI 不仅仅是聊天框里的文字，而是空间中存在的实体。

### 可扩展性
*   **角色扩展**: 易于添加新的角色（如"调解员"、"观众"）。
*   **模型替换**: `llmService.js` 封装了 API 调用，可轻松切换至 GPT-4, Claude 或本地模型。
*   **场景定制**: 前端支持动态调整桌子形状和人数（`TableDesignPanel`），适应不同规模的会议或辩论。

---

## 6. 开发、发布与使用说明

### 环境依赖
*   **Node.js**: v18.0.0+
*   **NPM**: v8.0.0+
*   **API Key**: DeepSeek API Key (或其他兼容 OpenAI 格式的 Key)

### 安装与运行步骤

1.  **克隆项目**
    ```bash
    git clone <repository_url>
    cd openAgentDebate
    ```

2.  **配置环境变量**
    复制 `.env.example` 为 `.env` 并填入 Key：
    ```env
    DEEPSEEK_API_KEY=sk-your-key-here
    PORT=3000
    ```

3.  **安装依赖**
    ```bash
    # 安装根目录/后端依赖
    npm install
    cd server && npm install
    
    # 安装前端依赖
    cd ../frontend && npm install
    ```

4.  **启动项目**
    *   **方式 A (推荐)**: 使用根目录启动脚本
        ```bash
        # Windows
        start.bat
        ```
    *   **方式 B (手动)**:
        ```bash
        # 终端 1: 启动后端
        cd server
        node index.js
        
        # 终端 2: 启动前端
        cd frontend
        npm run dev
        ```

5.  **访问应用**
    打开浏览器访问 `http://localhost:5173`。

### 关键配置
*   `config/debate_config.json`: 设置辩论主题、轮次数量、Agent 人设（Prompt）。
*   `frontend/src/config/avatarConfig.js`: 调整 3D Avatar 的视觉参数。

---

## 7. 团队与分工

*   **架构设计**: DevOps Architect
*   **前端开发**: React/Three.js Engineer
*   **后端开发**: Node.js Backend Engineer
*   **AI 策略**: Prompt Engineer

---

## 附录：核心代码实现示例

### 1. Agent 基类设计 (`server/agents/BaseAgent.js`)

```javascript
class BaseAgent {
    constructor(config) {
        this.id = config.id;
        this.name = config.name;
        this.role = config.role;
        this.stance = config.stance;
        this.personality = config.personality;
        this.systemPrompt = this._buildSystemPrompt();
    }

    _buildSystemPrompt() {
        return `You are ${this.name}, a ${this.role} in a debate.
        Stance: ${this.stance}
        Personality: ${this.personality}
        Please speak concisely and logically.`;
    }

    async speak(history) {
        // 调用 LLM 服务生成回复
        return await llmService.generate(this.systemPrompt, history);
    }
}
```

### 2. 前端 3D Avatar (`frontend/src/components/Avatar.jsx`)

```javascript
export default function Avatar({ isSpeaking, ...props }) {
    // 使用 useFrame 实现跳动动画
    useFrame((state) => {
        if (isSpeaking) {
            // 计算跳动高度
            const jumpHeight = Math.sin(state.clock.elapsedTime * 10) * 0.2;
            meshRef.current.position.y = BASE_Y + jumpHeight;
        }
    });

    return (
        <group {...props}>
            <mesh ref={meshRef}>
                <boxGeometry />
                <meshStandardMaterial color={isSpeaking ? 'yellow' : 'blue'} />
            </mesh>
        </group>
    );
}
```
