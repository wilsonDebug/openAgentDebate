# OpenAgents Usage Detection Guide

This document outlines the methodology for identifying if a software system utilizes the OpenAgents framework.

## 1. System Identity Check

### 1.1 Dependency Analysis
Check project configuration files for direct dependencies.

*   **Node.js (`package.json`)**:
    Look for:
    ```json
    "dependencies": {
      "openagents-core": "^x.x.x",
      "openagents-sdk": "^x.x.x"
    }
    ```
*   **Python (`requirements.txt` / `pyproject.toml`)**:
    Look for:
    ```text
    openagents>=1.0.0
    ```
*   **Java (`pom.xml` / `build.gradle`)**:
    Look for Group ID `org.openagents`.

### 1.2 Import Analysis
Scan source code for import statements.
*   `import { Agent } from 'openagents-core';`
*   `from openagents import Agent`

## 2. Feature Recognition

### 2.1 API Patterns
*   **Agent Initialization**: `new Agent({ role: '...', capabilities: [...] })`
*   **Task Delegation**: `agent.delegate(task)`
*   **Memory Management**: `agent.memory.recall(context)`

### 2.2 Configuration Files
Look for standard configuration files in the project root:
*   `agent-config.yaml`
*   `openagents.json`
*   `network.yaml` (Defines agent mesh network)

### 2.3 Communication Protocol
*   **Ports**: Default ports often used by OpenAgents (e.g., 8888, 9000 for agent mesh).
*   **Headers**: HTTP/WebSocket headers like `X-OpenAgent-ID`, `X-Agent-Signature`.

## 3. Runtime Characteristics

### 3.1 Startup Logs
Check standard output for initialization banners:
```text
[OpenAgents] System initializing...
[OpenAgents] Connected to Agent Network at ...
```

### 3.2 Process List
Look for process names:
*   `openagent-daemon`
*   `agent-runner`

### 3.3 Management Interfaces
*   Existence of a local dashboard at `http://localhost:8888/dashboard`.
*   Health check endpoints at `/api/v1/agent/health`.

## 4. Architectural Characteristics

### 4.1 Microservices Pattern
*   Agents deployed as independent containers/services.
*   Use of a central "Orchestrator" or "Hive" service.

### 4.2 Lifecycle Management
*   Standard states: `INITIALIZING` -> `IDLE` -> `WORKING` -> `HIBERNATING`.
*   Automatic recovery and state persistence mechanisms.

## 5. Verification Method (Manual)

1.  **File Search**: Run `grep -r "openagents" .` in the project root.
2.  **Network Scan**: Check for listening ports associated with agent communication.
3.  **Documentation Review**: Check `README.md` or architecture docs for mentions of "OpenAgents".
