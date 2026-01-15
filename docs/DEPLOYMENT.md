# AI Debate Demo System - Deployment Guide

This document outlines the procedures for deploying and starting the AI Debate Demo System. It covers both containerized deployment (recommended) and manual deployment.

## Prerequisites

- **Docker & Docker Compose**: For containerized deployment.
- **Node.js (v16+) & npm**: For manual deployment.
- **DeepSeek API Key**: A valid API key is required for Agent intelligence.

## Configuration

Before deploying, ensure the environment variables are configured.

1. Navigate to the project root: `agent_debate_demo/`
2. Ensure the `.env` file exists in `server/` or root (depending on setup). The system looks for `server/.env`.

**Required Environment Variables (`server/.env`):**
```env
DEEPSEEK_API_KEY=your_api_key_here
PORT=3000
```

## Option 1: Docker Deployment (Recommended)

We provide a `docker-compose.yml` file to orchestrate both the frontend and backend services.

### Steps

1. **Navigate to the project root**:
   ```bash
   cd agent_debate_demo
   ```

2. **Build and Start Services**:
   ```bash
   docker-compose up -d --build
   ```
   - `-d`: Runs containers in detached mode (background).
   - `--build`: Forces a rebuild of images to ensure latest code is used.

3. **Verify Deployment**:
   - **Frontend**: Access http://localhost:80 (or just http://localhost)
   - **Backend Health Check**: http://localhost:3000/health
   - **Logs**: View logs with `docker-compose logs -f`

4. **Stop Services**:
   ```bash
   docker-compose down
   ```

### Architecture
- **Frontend Container**: Nginx server hosting the built React application.
- **Backend Container**: Node.js server running the Debate logic and Socket.io.
- **Networking**: Both containers share a bridge network `debate-network`.

## Option 2: Manual Deployment

If you prefer to run directly on the host machine.

### Backend

1. Navigate to server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   Server runs on `http://localhost:3000`.

### Frontend

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
   Or build for production:
   ```bash
   npm run build
   npm run preview
   ```
   Frontend runs on `http://localhost:5173` (dev) or configured preview port.

## Verification & Monitoring

### Health Checks
The backend provides a `/health` endpoint that returns system status:
```json
{
  "status": "ok",
  "uptime": 123.45,
  "timestamp": "2023-10-27T10:00:00.000Z",
  "persistence": "mounted"
}
```

### E2E Testing
Run the automated system test to verify full functionality:
```bash
node test_scripts/full_system_test.js
```

## Troubleshooting

- **Socket Connection Failed**: 
  - Ensure backend is running on port 3000.
  - Check browser console for CORS errors.
  - In Docker, ensure port mapping `3000:3000` is active.

- **API Errors (401/500)**:
  - Verify `DEEPSEEK_API_KEY` is correct in `.env`.
  - Check backend logs for detailed error messages.

- **Persistence Issues**:
  - Ensure the `data/` directory has write permissions.
  - In Docker, verify the volume mount `server/data:/app/data`.
