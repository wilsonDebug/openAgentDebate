# Agent Deployment & Configuration Guide

This guide provides comprehensive instructions for deploying agents, configuring server connections, and managing API keys securely.

## 1. System Requirements

*   **OS**: Windows 10/11, Linux (Ubuntu 20.04+), or macOS.
*   **Runtime**: Node.js v18.0.0 or higher.
*   **Memory**: Minimum 4GB RAM recommended.
*   **Network**: Access to the central server (default port 3000) and external LLM APIs (HTTPS port 443).

## 2. Installation & Setup

1.  **Clone Repository**:
    ```bash
    git clone <repository_url>
    cd agent_debate_demo
    ```

2.  **Install Dependencies**:
    ```bash
    cd server
    npm install
    cd ../frontend
    npm install
    ```

3.  **Environment Configuration**:
    *   Create a `.env` file in the project root (`agent_debate_demo/.env`).
    *   Use the provided template or the following format:

    ```env
    # LLM Provider Configuration
    DEEPSEEK_API_KEY=sk-your_actual_api_key_here
    API_BASE_URL=https://api.deepseek.com
    
    # Server Configuration
    PORT=3000
    LOG_LEVEL=info
    ```

## 3. Server Connection Configuration

The agents communicate with the central server via WebSockets.

*   **Configuration File**: `server/index.js` (Server-side) and `frontend/src/main.tsx` (Client-side connection logic).
*   **Default Address**: `http://localhost:3000`
*   **Port Requirements**:
    *   **TCP 3000**: Main API and WebSocket server.
    *   **TCP 80/5173**: Frontend access.
*   **Authentication**:
    *   Currently, the demo uses open socket connections.
    *   **Security Note**: Ensure your firewall restricts access to port 3000 to trusted IPs only.

## 4. API Key Management (Security & Recovery)

### Key Storage
*   API keys are stored **ONLY** in the `.env` file in the project root.
*   **NEVER** commit `.env` to version control (ensure it is listed in `.gitignore`).

### If API Key is Lost:
1.  **Check Backups**: Look for secure backups of your environment variables.
2.  **Regenerate**: If the key is irretrievable, log in to your LLM provider (e.g., DeepSeek Platform), revoke the old key, and generate a new one.
3.  **Update System**:
    *   Open `.env` file.
    *   Update `DEEPSEEK_API_KEY=new_key_...`
    *   **Restart the Server** to apply changes.

### Best Practices
*   Rotate keys periodically (e.g., every 90 days).
*   Use a secrets manager (e.g., AWS Secrets Manager, HashiCorp Vault) for production deployments instead of `.env` files.

## 5. Startup & Troubleshooting

### Startup Command
Use the provided batch script for a one-click start (Windows):
```batch
.\start.bat
```

Or manual startup:
```bash
# Terminal 1 (Server)
cd server
node index.js

# Terminal 2 (Frontend)
cd frontend
npm run dev
```

### Common Issues

**Issue: "API Key missing or error"**
*   **Cause**: The `DEEPSEEK_API_KEY` is not set or is incorrect in `.env`.
*   **Fix**: Check `.env` content. Ensure no extra spaces. Restart server after changes.

**Issue: Connection Refused**
*   **Cause**: Server is not running or firewall is blocking port 3000.
*   **Fix**: Verify server logs for startup success. Check firewall settings.

### Connection Test
Run the full system test to verify connectivity and agent functionality:
```bash
cd test_scripts
node full_system_test.js
```
*   **Success Criteria**: All checks passed, "RESULT: SUCCESS".
