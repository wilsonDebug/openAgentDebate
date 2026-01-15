# Agent Debate Demo

## 1. 项目简介
这是一个基于AI代理的多方辩论演示系统。包含正方、反方和裁判三个AI角色，在一个3D虚拟谈判桌环境中进行实时辩论。

## 2. 功能特性
- **多Agent系统**：三个具有独立立场和人格的AI Agent。
- **3D可视化**：使用WebGL/Three.js渲染辩论场景。
- **实时通信**：基于WebSocket的实时消息传输。
- **LLM集成**：通过DeepSeek API实现自然语言生成。
- **持久化存储**：辩论历史自动保存至 `server/data/history.json`，支持断点续传。
- **Web导航**：提供首页和辩论室的路由导航。

## 3. 目录结构
- `/agents`: Agent核心逻辑 (BaseAgent, Proponent, Opponent, Judge)
- `/server`: Node.js后端服务 & WebSocket处理
  - `/data`: 存放持久化数据
- `/frontend`: React + Three.js 前端应用
  - `/src/pages`: 页面组件 (HomePage, DebatePage)
  - `/src/components`: 3D场景组件
- `/config`: 配置文件 (debate_config.json)
- `/docs`: 文档

## 4. 如何运行

### 环境要求
- Node.js v16+
- DeepSeek API Key (配置在根目录 .env)

### 启动步骤
1. **安装依赖**
   ```bash
   # 根目录
   npm install
   
   # 前端目录
   cd frontend
   npm install
   ```

2. **启动后端**
   ```bash
   cd server
   node index.js
   ```
   后端服务运行在 `http://localhost:3000`

3. **启动前端**
   ```bash
   cd frontend
   npm run dev
   ```
   前端访问地址 `http://localhost:5173`

## 5. 交互说明
1. **首页**: 访问 `http://localhost:5173`，点击 "Enter Debate Room" 进入。
2. **辩论室**:
   - 点击 "Start Debate" 开始辩论。
   - 裁判将首先发言介绍主题。
   - 点击 "Next Turn" 推进下一位辩手发言。
   - 界面实时显示3D Avatar的说话状态和对话历史。
   - 点击 "Stop" 暂停辩论（状态会自动保存）。
