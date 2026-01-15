# Project Context

## Purpose
Agent Debate Demo 是一个基于AI代理的多方辩论演示系统，旨在展示多个AI Agent在3D虚拟环境中进行实时辩论的能力。该系统包含正方、反方和裁判三个AI角色，它们在虚拟谈判桌上进行结构化辩论，并通过3D可视化界面实时展示辩论过程。

## Tech Stack

### Backend
- Node.js v20.0.0
- Express.js v5.2.1 (Web框架)
- Socket.IO v4.8.3 (WebSocket实时通信)
- Winston v3.19.0 (日志管理)
- Axios v1.13.2 (HTTP客户端)
- bcryptjs v3.0.3 (密码加密)
- jsonwebtoken v9.0.3 (JWT认证)
- js-yaml v4.1.1 (YAML解析)
- swagger-jsdoc v6.2.8 + swagger-ui-express v5.0.1 (API文档)
- prom-client v15.1.3 (Prometheus监控指标)
- ajv v8.17.1 (JSON Schema验证)
- pdfkit v0.17.2 (PDF生成)

### Frontend
- React v19.2.0 (UI框架)
- React Router DOM v7.11.0 (路由管理)
- Vite v4.5.3 (构建工具)
- Three.js v0.182.0 (3D渲染)
- @react-three/fiber v9.5.0 (React Three.js集成)
- @react-three/drei v10.7.7 (Three.js辅助组件)
- @dnd-kit/core v6.3.1 (拖拽功能)
- Socket.IO Client v4.8.3 (WebSocket客户端)
- TypeScript v5.9.3 (类型系统)

### Infrastructure
- Docker & Docker Compose (容器化部署)
- Prometheus (监控)
- Grafana (可视化)
- Terraform (基础设施即代码)

### LLM Integration
- DeepSeek API (大语言模型)
- API Base URL: https://api.deepseek.com

## Project Conventions

### DevOps Standards
Refer to [DEVOPS.md](DEVOPS.md) for detailed DevOps Architect standards, responsibilities, and operational guidelines.

### Code Style
- **JavaScript/Node.js**: 使用ES6+语法，遵循Airbnb风格指南
- **TypeScript**: 严格模式，使用接口定义类型
- **React**: 函数组件 + Hooks，避免类组件
- **命名约定**:
  - 文件名: kebab-case (如 `agent-manager.js`)
  - 变量/函数: camelCase (如 `getUserById`)
  - 类名: PascalCase (如 `AgentManager`)
  - 常量: UPPER_SNAKE_CASE (如 `MAX_RETRY_COUNT`)
- **注释**: 使用JSDoc格式为公共API添加文档注释
- **Git提交**: 使用约定式提交 (Conventional Commits)

### Architecture Patterns
- **分层架构**: Controller → Service → Model
- **模块化设计**: 每个Agent作为独立模块，支持动态加载
- **事件驱动**: 使用EventEmitter/Socket.IO进行组件间通信
- **依赖注入**: 通过构造函数注入依赖
- **单一职责**: 每个模块只负责一个功能
- **开放封闭原则**: 对扩展开放，对修改封闭

### Testing Strategy
- **单元测试**: 使用Jest测试独立模块
- **集成测试**: 测试模块间交互
- **端到端测试**: 测试完整用户流程
- **性能测试**: 使用load_test.js进行负载测试
- **边界测试**: 使用boundary_test.js测试极端情况
- **测试覆盖率**: 目标覆盖率 > 80%

### Git Workflow
- **主分支**: `main` (生产环境)
- **开发分支**: `develop` (开发环境)
- **功能分支**: `feature/功能名称`
- **修复分支**: `fix/问题描述`
- **发布分支**: `release/版本号`
- **合并策略**: 使用Pull Request进行代码审查

## Domain Context

### Agent系统
- **BaseAgent**: 所有Agent的基类，定义通用接口
- **ProponentAgent**: 正方Agent，支持特定立场
- **OpponentAgent**: 反方Agent，持反对立场
- **JudgeAgent**: 裁判Agent，中立评估双方论点
- **GuestSpeaker**: 自定义Agent，可动态添加

### 辩论流程
1. **初始化**: 裁判介绍辩论主题
2. **轮流发言**: 正方 → 反方 → 裁判，循环进行
3. **实时展示**: 3D Avatar显示说话状态
4. **历史记录**: 所有对话保存至 `server/data/history.json`
5. **断点续传**: 支持暂停后继续辩论

### 3D可视化
- 使用Three.js渲染虚拟谈判桌
- 每个Agent有独立的3D Avatar
- 说话时Avatar会有动画效果
- 支持拖拽调整座位布局

## Important Constraints

### 技术约束
- **Node.js版本**: 必须使用v20.0.0
- **API限制**: DeepSeek API有速率限制，需要实现重试机制
- **WebSocket连接**: 需要处理连接断开和重连
- **内存管理**: 长时间运行需要注意内存泄漏

### 业务约束
- **实时性要求**: 辩论对话延迟 < 2秒
- **并发支持**: 支持最多10个并发辩论房间
- **数据持久化**: 辩论历史必须可靠保存
- **安全性**: API Key不能暴露在前端代码中

### 性能约束
- **响应时间**: API调用 < 5秒
- **渲染帧率**: 3D场景 > 30 FPS
- **内存使用**: 单个Agent < 100MB
- **并发连接**: 支持100个同时连接的客户端

## External Dependencies

### API服务
- **DeepSeek API**: https://api.deepseek.com
  - 用途: 生成AI对话内容
  - 认证: API Key存储在环境变量中
  - 限制: 需要实现速率限制和错误重试

### 开发工具
- **OpenSpec**: @fission-ai/openspec (规范驱动开发)
- **ESLint**: 代码质量检查
- **Prettier**: 代码格式化

### 部署环境
- **Docker Hub**: 镜像仓库
- **Prometheus**: 监控数据收集 (端口: 9090)
- **Grafana**: 监控数据可视化 (端口: 3001)

### 配置文件
- **环境变量**: `.env` (包含API Key等敏感信息)
- **辩论配置**: `config/debate_config.json`
- **Prometheus配置**: `monitoring/prometheus/prometheus.yml`
- **Terraform配置**: `terraform/` 目录

## Security Considerations
- API Key存储在环境变量中，不提交到代码仓库
- 使用bcryptjs加密用户密码
- JWT Token用于用户认证
- CORS配置限制跨域访问
- 输入验证使用ajv JSON Schema验证
- 日志不记录敏感信息

## Monitoring & Logging
- **日志级别**: error, warn, info, debug
- **日志位置**: `server/logs/`
  - `combined.log`: 所有日志
  - `error.log`: 错误日志
  - `llm_api.log`: LLM API调用日志
- **监控指标**: 使用Prometheus收集性能指标
- **健康检查**: `/health` 端点用于服务健康检查
- **API文档**: Swagger UI在 `/api-docs` 端点

## Development Workflow
1. 使用OpenSpec创建变更提案
2. 实现功能并编写测试
3. 运行lint和typecheck确保代码质量
4. 提交Pull Request进行代码审查
5. 合并到develop分支进行测试
6. 部署到测试环境验证
7. 合并到main分支发布到生产环境