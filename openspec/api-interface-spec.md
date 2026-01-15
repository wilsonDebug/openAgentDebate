# API Interface Specification

## Purpose
定义Agent辩论演示系统的API接口设计规范，确保所有接口实现严格遵循OpenSpec标准，统一团队开发标准，纠正当前的开发偏差，保障系统接口的一致性和兼容性。

## OpenSpec Compliance
本规范严格遵循OpenSpec标准，包括：
- 需求驱动开发（Requirement-Driven Development）
- 场景化验证（Scenario-Based Validation）
- 可追溯性（Traceability）
- 明确的验收标准（Acceptance Criteria）

## API Design Principles

### 1. RESTful Design
- 使用标准HTTP方法：GET、POST、PUT、DELETE
- 资源导向的URL设计
- 统一的响应格式
- 合理的状态码使用

### 2. WebSocket Events
- 明确的事件名称和payload结构
- 事件类型：server（服务器发送）、client（客户端发送）
- 实时性保证

### 3. Error Handling
- 统一的错误响应格式
- 明确的错误码定义
- 友好的错误消息

### 4. Security
- JWT Token认证
- API Key认证
- CORS配置
- 输入验证

### 5. Performance
- 响应时间 < 2秒
- 支持并发请求
- 合理的速率限制

## API Endpoints

### Health Check

#### GET /health
**Purpose**: 健康检查端点，用于Docker和负载均衡器

**Request**: 无

**Response**:
```json
{
  "status": "healthy",
  "timestamp": "2026-01-13T08:00:00Z"
}
```

**Status Codes**:
- 200: 服务器健康
- 500: 服务器内部错误

**OpenSpec Traceability**:
- Requirement: System Health Monitoring
- Scenario: Health check endpoint returns server status
- Acceptance Criteria: Returns 200 with healthy status

---

### Metrics

#### GET /metrics
**Purpose**: 暴露Prometheus监控指标

**Request**: 无

**Response**: text/plain格式的Prometheus指标数据

**Status Codes**:
- 200: 成功返回指标
- 500: 服务器内部错误

**OpenSpec Traceability**:
- Requirement: Performance Monitoring
- Scenario: Expose Prometheus metrics for scraping
- Acceptance Criteria: Returns valid Prometheus metrics format

---

### User Management

#### GET /api/users
**Purpose**: 获取当前连接的用户列表

**Request**: 无

**Response**:
```json
{
  "timestamp": "2026-01-13T08:00:00Z",
  "count": 5,
  "users": [
    {
      "id": "abc123",
      "name": "Guest 123",
      "role": "Observer",
      "status": "online",
      "isAgent": false,
      "connectedAt": "2026-01-13T08:00:00Z",
      "joinedAt": "2026-01-13T08:01:00Z",
      "hasJoined": true
    }
  ]
}
```

**Status Codes**:
- 200: 成功返回用户列表
- 500: 服务器内部错误

**OpenSpec Traceability**:
- Requirement: User Authentication
- Scenario: Get current connected users list
- Acceptance Criteria: Returns array of users with all required fields

---

### Table Design

#### POST /api/generate-table-spec
**Purpose**: 根据人数和形状生成表格规格

**Request**:
```json
{
  "numPeople": 8,
  "shape": "round"
}
```

**Parameters**:
- numPeople (integer, required): 人数，范围1-100
- shape (string, required): 桌子形状，枚举值：["round", "rectangular", "oval", "theater"]

**Response**:
```json
{
  "numPeople": 8,
  "shape": "round",
  "dimensions": {
    "type": "round",
    "radius": 140
  },
  "splitInfo": "1 table of 8 people",
  "tables": [
    {
      "id": 1,
      "count": 8
    }
  ]
}
```

**Status Codes**:
- 200: 成功生成表格规格
- 400: 请求参数错误
- 500: 服务器内部错误

**OpenSpec Traceability**:
- Requirement: 3D Visualization
- Scenario: Generate table specifications based on user input
- Acceptance Criteria: Returns valid table dimensions and configuration

---

### Authentication

#### POST /api/auth/register
**Purpose**: 用户注册

**Request**:
```json
{
  "username": "guest123",
  "email": "guest@example.com",
  "password": "password123"
}
```

**Parameters**:
- username (string, required): 用户名，3-50字符
- email (string, required): 电子邮件，有效格式
- password (string, required): 密码，至少6字符

**Response**:
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "userId": "user123",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2026-01-13T08:00:00Z"
}
```

**Status Codes**:
- 200: 注册成功
- 400: 请求参数错误（用户名已存在、邮箱格式错误、密码过短）
- 500: 服务器内部错误

**OpenSpec Traceability**:
- Requirement: User Authentication
- Scenario: Successful registration with valid data
- Acceptance Criteria: Returns JWT token and user ID

---

#### POST /api/auth/login
**Purpose**: 用户登录

**Request**:
```json
{
  "username": "guest123",
  "password": "password123"
}
```

**Parameters**:
- username (string, required): 用户名
- password (string, required): 密码

**Response**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "userId": "user123",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresAt": "2026-01-14T08:00:00Z"
  },
  "timestamp": "2026-01-13T08:00:00Z"
}
```

**Status Codes**:
- 200: 登录成功
- 401: 用户名或密码错误
- 500: 服务器内部错误

**OpenSpec Traceability**:
- Requirement: User Authentication
- Scenario: Successful login with valid credentials
- Acceptance Criteria: Returns JWT token with expiration time

---

## WebSocket Events

### Server Events (服务器发送)

#### participants_update
**Purpose**: 更新参与者列表

**Payload**:
```json
[
  {
    "id": "abc123",
    "name": "Guest 123",
    "role": "Observer",
    "status": "online",
    "isAgent": false,
    "connectedAt": "2026-01-13T08:00:00Z",
    "joinedAt": "2026-01-13T08:01:00Z",
    "hasJoined": true
  }
]
```

**OpenSpec Traceability**:
- Requirement: User Authentication
- Scenario: Broadcast updated participant list
- Acceptance Criteria: All users have required fields and valid status

---

#### user_joined
**Purpose**: 用户加入通知

**Payload**:
```json
{
  "id": "abc123",
  "name": "Guest 123",
  "role": "Observer",
  "status": "online",
  "isAgent": false,
  "connectedAt": "2026-01-13T08:00:00Z",
  "joinedAt": "2026-01-13T08:01:00Z",
  "hasJoined": true
}
```

**OpenSpec Traceability**:
- Requirement: User Authentication
- Scenario: Notify all clients when user joins debate
- Acceptance Criteria: Broadcasts user object with joinedAt timestamp

---

#### new_message
**Purpose**: 新消息

**Payload**:
```json
{
  "role": "Proponent",
  "name": "Alex",
  "content": "AI发展会创造更多就业机会",
  "timestamp": "2026-01-13T08:02:00Z"
}
```

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: Broadcast agent message to all clients
- Acceptance Criteria: Message contains all required fields and valid timestamp

---

#### agent_status
**Purpose**: Agent状态更新

**Payload**:
```json
{
  "agent": "proponent",
  "status": "speaking"
}
```

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: Update agent status (idle/thinking/speaking/offline)
- Acceptance Criteria: Agent ID and status are valid enum values

---

#### debate_status
**Purpose**: 辩论状态更新

**Payload**:
```json
{
  "status": "running",
  "currentTurn": "proponent",
  "round": 1,
  "winner": null,
  "summaryPhase": false,
  "summarySpeakers": {
    "proponent": "Alex",
    "opponent": "Sam"
  }
}
```

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: Broadcast debate status to all clients
- Acceptance Criteria: Status is valid enum and all fields are present

---

### Client Events (客户端发送)

#### join_debate
**Purpose**: 加入辩论

**Payload**: null

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: User requests to join debate session
- Acceptance Criteria: User is added to debate and status is updated

---

#### start_debate
**Purpose**: 开始辩论

**Payload**: null

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: User requests to start debate
- Acceptance Criteria: Debate status changes to running and first agent speaks

---

#### next_turn
**Purpose**: 下一轮

**Payload**: null

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: User requests next turn in debate
- Acceptance Criteria: Next agent is notified and responds

---

#### stop_debate
**Purpose**: 结束辩论

**Payload**: null

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: User requests to stop debate
- Acceptance Criteria: Debate status changes to stopped and state is saved

---

#### user_message
**Purpose**: 用户发送消息

**Payload**:
```json
{
  "role": "Observer",
  "name": "Guest 123",
  "content": "我认为这个观点很有趣"
}
```

**OpenSpec Traceability**:
- Requirement: Agent System
- Scenario: User sends message to debate
- Acceptance Criteria: Message is broadcast to all clients

---

#### user_logout
**Purpose**: 用户登出

**Payload**: null

**OpenSpec Traceability**:
- Requirement: User Authentication
- Scenario: User requests to logout
- Acceptance Criteria: User is removed from participant list

---

## Error Codes

### General Error Codes

#### 400 Bad Request
**Message**: "请求参数错误"
**Description**: 请求参数格式不正确或缺少必要参数
**Solution**: 检查请求参数，确保所有必需字段都存在且格式正确

#### 401 Unauthorized
**Message**: "未授权访问"
**Description**: 缺少认证信息或认证失败
**Solution**: 提供有效的JWT token或API Key

#### 403 Forbidden
**Message**: "禁止访问"
**Description**: 没有权限执行此操作
**Solution**: 检查用户权限或联系管理员

#### 404 Not Found
**Message**: "资源不存在"
**Description**: 请求的资源不存在
**Solution**: 检查资源路径或ID是否正确

#### 500 Internal Server Error
**Message**: "服务器内部错误"
**Description**: 服务器发生内部错误
**Solution**: 查看服务器日志，联系技术支持

### Business Error Codes

#### 1001 Debate Already Started
**Message**: "辩论已开始"
**Description**: 辩论已经开始，无法重复开始
**Solution**: 等待当前辩论结束或创建新的辩论

#### 1002 Debate Not Started
**Message**: "辩论未开始"
**Description**: 辩论尚未开始，无法执行此操作
**Solution**: 先开始辩论再执行此操作

#### 1003 User Count Exceeded
**Message**: "人数超出限制"
**Description**: 人数超出系统限制
**Solution**: 减少参与人数或联系管理员

#### 1004 Invalid Table Shape
**Message**: "无效的桌子形状"
**Description**: 桌子形状不支持
**Solution**: 使用支持的桌子形状：round、rectangular、oval、theater

#### 1005 Agent Connection Failed
**Message**: "Agent连接失败"
**Description**: 无法连接到Agent
**Solution**: 检查Agent服务状态或重试

#### 1006 Message Send Failed
**Message**: "消息发送失败"
**Description**: 消息发送失败
**Solution**: 检查网络连接或稍后重试

---

## Data Models

### User Model
```json
{
  "id": "string",
  "name": "string",
  "role": "string",
  "status": "string",
  "isAgent": "boolean",
  "connectedAt": "string",
  "joinedAt": "string",
  "hasJoined": "boolean"
}
```

### Message Model
```json
{
  "role": "string",
  "name": "string",
  "content": "string",
  "timestamp": "string"
}
```

### AgentStatus Model
```json
{
  "agent": "string",
  "status": "string"
}
```

### DebateStatus Model
```json
{
  "status": "string",
  "currentTurn": "string",
  "round": "integer",
  "winner": "string",
  "summaryPhase": "boolean",
  "summarySpeakers": {
    "proponent": "string",
    "opponent": "string"
  }
}
```

### TableDesignRequest Model
```json
{
  "numPeople": "integer",
  "shape": "string"
}
```

### TableDesignResponse Model
```json
{
  "numPeople": "integer",
  "shape": "string",
  "dimensions": {
    "type": "string",
    "radius": "number",
    "length": "number",
    "width": "number"
  },
  "splitInfo": "string",
  "tables": [
    {
      "id": "integer",
      "count": "integer"
    }
  ]
}
```

---

## Security

### Authentication Methods

#### JWT Token Authentication
**Header**: `Authorization: Bearer <token>`
**Description**: 使用JWT令牌进行认证
**Token Expiration**: 24小时
**Refresh Mechanism**: 用户可以在token过期前请求刷新

#### API Key Authentication
**Header**: `X-API-Key: <api-key>`
**Description**: API密钥认证，用于DeepSeek API调用
**Storage**: 存储在环境变量中，不提交到代码仓库

### CORS Configuration
**Allowed Origins**: `*`（开发环境）
**Allowed Methods**: GET、POST、PUT、DELETE
**Allowed Headers**: Content-Type、Authorization、X-API-Key

---

## Performance Requirements

### Response Time
- **Health Check**: < 100ms
- **User List**: < 200ms
- **Table Generation**: < 500ms
- **Authentication**: < 1000ms

### Concurrency
- **WebSocket Connections**: 支持100个并发连接
- **API Requests**: 支持50个并发请求
- **Debate Rooms**: 支持10个并发辩论房间

### Rate Limiting
- **Authentication API**: 10请求/分钟
- **User API**: 100请求/分钟
- **WebSocket Events**: 无限制（实时通信）

---

## Validation Rules

### Input Validation
- **JSON Schema**: 使用ajv库验证请求体
- **Type Checking**: TypeScript类型检查
- **Sanitization**: 防止SQL注入、XSS攻击

### Response Validation
- **Schema Validation**: 响应必须符合定义的schema
- **Timestamp Format**: ISO 8601格式（YYYY-MM-DDTHH:mm:ssZ）
- **Enum Validation**: 枚举值必须符合定义

---

## Testing Requirements

### Unit Tests
- **Coverage**: > 80%
- **Framework**: Jest
- **Location**: `server/test/`

### Integration Tests
- **Coverage**: > 70%
- **Framework**: Jest + Supertest
- **Location**: `server/test/`

### End-to-End Tests
- **Coverage**: > 60%
- **Framework**: Automated testing tool
- **Location**: `tools/automated-testing-tool/`

---

## Documentation

### API Documentation
- **Format**: Swagger UI
- **Location**: `/api-docs`
- **Version**: 与代码同步更新

### OpenSpec Traceability
- **Requirement Files**: 所有需求定义在`openspec/specs/`目录
- **Scenario Validation**: 每个需求都有场景化验证标准
- **Acceptance Criteria**: 每个需求都有明确的验收标准
- **Implementation Tracking**: 记录每个需求的实现状态

---

## Implementation Guidelines

### Code Style
- **JavaScript**: ES6+语法，Airbnb风格指南
- **TypeScript**: 严格模式，使用接口定义类型
- **Comments**: JSDoc格式为公共API添加文档注释

### Git Workflow
- **Branch Strategy**: feature分支开发，develop分支集成，main分支发布
- **Commit Messages**: 遵循Conventional Commits规范
- **Pull Request**: 必须通过代码审查

### Deployment
- **Environment**: 开发、测试、生产环境分离
- **Configuration**: 使用环境变量管理不同环境的配置
- **Monitoring**: Prometheus + Grafana监控

---

## Version Control

### Current Version: 1.0.0
### Last Updated: 2026-01-13
### Changelog:
- v1.0.0 (2026-01-13): 初始版本，基于OpenSpec标准制定完整的API接口设计规范
