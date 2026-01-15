# Agent System

## Purpose
定义AI Agent系统的核心功能需求，包括Agent管理、动态加载、辩论流程控制和消息传递。

## Requirements

### Requirement: Agent Base Interface
系统必须定义统一的Agent基类接口，所有Agent必须实现此接口。

#### Scenario: BaseAgent defines common methods
- **WHEN** 创建新的Agent类
- **THEN** 必须继承自BaseAgent
- **AND** 实现speak()方法用于生成发言内容
- **AND** 实现debate()方法用于参与辩论
- **AND** 实现vote()方法用于投票（如适用）

#### Scenario: Agent initialization requires configuration
- **WHEN** 初始化Agent实例
- **THEN** 必须提供agentId、name、role和stance配置
- **AND** 配置包含Agent的立场和人格特征

### Requirement: Dynamic Agent Loading
系统必须支持在运行时动态加载和卸载Agent，无需重启服务器。

#### Scenario: Load agent from file
- **WHEN** 管理员通过API或配置文件添加新Agent
- **THEN** 系统加载Agent模块并验证接口合规性
- **AND** 将Agent注册到AgentManager中
- **AND** Agent立即可用于辩论

#### Scenario: Load agent from API
- **WHEN** 客户端通过REST API提交新Agent代码
- **THEN** 系统验证代码安全性
- **AND** 验证Agent接口合规性
- **AND** 将Agent注册到系统中

#### Scenario: Unload agent dynamically
- **WHEN** 管理员请求移除Agent
- **THEN** 系统从AgentManager中注销Agent
- **AND** 清理Agent占用的资源
- **AND** 不影响正在进行的辩论

#### Scenario: Agent capability validation
- **WHEN** 新Agent被加载
- **THEN** 系统验证Agent实现了所有必需方法
- **AND** 验证Agent的配置格式正确
- **AND** 如果验证失败，返回详细错误信息

### Requirement: Agent Registry
系统必须维护一个中央Agent注册表，管理所有活跃的Agent。

#### Scenario: List all registered agents
- **WHEN** 客户端请求获取Agent列表
- **THEN** 系统返回所有已注册Agent的基本信息
- **AND** 信息包括agentId、name、role、stance和状态

#### Scenario: Get agent by ID
- **WHEN** 客户端请求特定Agent的详细信息
- **THEN** 系统返回该Agent的完整配置和状态
- **AND** 如果Agent不存在，返回404错误

#### Scenario: Update agent configuration
- **WHEN** 管理员更新Agent配置
- **THEN** 系统验证配置有效性
- **AND** 更新Agent的配置
- **AND** 新配置立即生效

### Requirement: Debate Flow Control
系统必须协调多个Agent之间的辩论流程。

#### Scenario: Initialize debate session
- **WHEN** 用户创建新的辩论会话
- **THEN** 系统分配唯一的sessionId
- **AND** 初始化辩论主题和规则
- **AND** 选择参与辩论的Agent

#### Scenario: Sequential turn management
- **WHEN** 辩论会话开始
- **THEN** 系统按照预定义顺序（正方→反方→裁判）轮询Agent
- **AND** 每个Agent依次发言
- **AND** 系统记录每次发言的内容和时间戳

#### Scenario: Next turn triggers agent response
- **WHEN** 用户点击"Next Turn"按钮
- **THEN** 系统通知下一位Agent发言
- **AND** Agent生成响应内容
- **AND** 系统通过WebSocket将响应广播给所有客户端

#### Scenario: Stop debate preserves state
- **WHEN** 用户点击"Stop"按钮
- **THEN** 系统暂停辩论流程
- **AND** 保存当前辩论状态到history.json
- **AND** 用户可以稍后恢复辩论

#### Scenario: Resume debate from saved state
- **WHEN** 用户请求恢复之前的辩论
- **THEN** 系统从history.json加载辩论状态
- **AND** 恢复所有Agent的上下文
- **AND** 辩论从上次停止的位置继续

### Requirement: Inter-Agent Communication
系统必须支持Agent之间的消息传递和协调。

#### Scenario: Broadcast agent message to clients
- **WHEN** Agent生成发言内容
- **THEN** 系统通过Socket.IO将消息广播给所有连接的客户端
- **AND** 消息包含agentId、content、timestamp和发言轮次

#### Scenario: Agent receives debate context
- **WHEN** Agent被轮到发言
- **THEN** 系统提供完整的辩论历史和上下文
- **AND** Agent可以基于历史信息生成相关回应

#### Scenario: Real-time message delivery
- **WHEN** Agent发送消息
- **THEN** 消息在2秒内传递给所有客户端
- **AND** 客户端实时更新UI显示

### Requirement: Agent Types
系统必须支持不同类型的Agent，每种类型有特定的行为和立场。

#### Scenario: Proponent Agent supports affirmative stance
- **WHEN** ProponentAgent参与辩论
- **THEN** Agent生成支持正方立场的论点
- **AND** 使用说服性语言支持主题

#### Scenario: Opponent Agent supports negative stance
- **WHEN** OpponentAgent参与辩论
- **THEN** Agent生成支持反方立场的论点
- **AND** 挑战正方的论点

#### Scenario: Judge Agent maintains neutrality
- **WHEN** JudgeAgent参与辩论
- **THEN** Agent评估双方的论点
- **AND** 提供中立的分析和总结
- **AND** 不偏向任何一方

#### Scenario: Guest Speaker supports custom stance
- **WHEN** GuestSpeaker参与辩论
- **THEN** Agent根据配置的立场发言
- **AND** 可以支持任意观点或角度

### Requirement: LLM Integration
系统必须集成大语言模型API来生成Agent的对话内容。

#### Scenario: Agent calls LLM API for response generation
- **WHEN** Agent需要生成发言内容
- **THEN** 系统调用DeepSeek API
- **AND** 传递辩论上下文和Agent立场作为prompt
- **AND** 接收API返回的生成内容

#### Scenario: Handle API rate limiting
- **WHEN** LLM API返回速率限制错误
- **THEN** 系统实现指数退避重试机制
- **AND** 最多重试3次
- **AND** 记录重试日志

#### Scenario: Handle API errors gracefully
- **WHEN** LLM API调用失败
- **THEN** 系统返回友好的错误消息给用户
- **AND** 记录详细错误日志
- **AND** 不影响其他Agent的运行

## Non-Functional Requirements

### Requirement: Performance
Agent系统必须满足性能要求。

#### Scenario: Agent response generation completes within 5 seconds
- **WHEN** Agent被轮到发言
- **THEN** 系统在5秒内生成并返回响应内容

#### Scenario: Support multiple concurrent debates
- **WHEN** 系统同时运行多个辩论会话
- **THEN** 系统支持至少10个并发辩论房间
- **AND** 每个房间的响应时间不受影响

### Requirement: Scalability
系统必须支持动态扩展。

#### Scenario: Add new agent without downtime
- **WHEN** 管理员添加新Agent
- **THEN** 系统在不停止服务的情况下加载Agent
- **AND** 不影响正在进行的辩论

#### Scenario: Handle increased load
- **WHEN** 用户数量增加
- **THEN** 系统可以水平扩展Agent处理能力
- **AND** 保持响应时间在可接受范围内

### Requirement: Reliability
系统必须确保辩论状态的可靠性。

#### Scenario: Auto-save debate state
- **WHEN** 辩论进行中
- **THEN** 系统每30秒自动保存一次辩论状态
- **AND** 防止数据丢失

#### Scenario: Recover from crash
- **WHEN** 服务器意外崩溃
- **THEN** 系统重启后可以从最近的保存点恢复辩论
- **AND** 用户可以继续未完成的辩论

### Requirement: Memory Management
系统必须有效管理内存使用。

#### Scenario: Agent memory usage is bounded
- **WHEN** Agent运行
- **THEN** 单个Agent的内存使用不超过100MB
- **AND** 系统监控内存使用情况

#### Scenario: Clean up completed debates
- **WHEN** 辩论会话结束
- **THEN** 系统清理该会话占用的内存
- **AND** 保留历史记录到文件系统