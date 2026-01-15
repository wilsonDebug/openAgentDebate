# DevOps Architecture & Operations Guide

This document outlines the DevOps architecture, tools, and operational procedures for the Agent Debate Demo application.

## 1. Infrastructure Architecture

The infrastructure is designed for high availability and scalability using AWS ECS (Elastic Container Service).

### Infrastructure as Code (IaC)
- **Tool**: Terraform
- **Directory**: `/terraform`
- **Resources**:
  - VPC with public/private subnets
  - Application Load Balancer (ALB)
  - ECS Cluster & Fargate Services
  - Security Groups
  - IAM Roles

### Containerization
- **Backend**: Node.js 18 (Alpine based)
- **Frontend**: Nginx (serving React static build)
- **Configuration**: `Dockerfile` in respective directories
- **Orchestration**: `docker-compose.yml` for local development

## 2. CI/CD Pipeline

The continuous integration and deployment pipeline is built with GitHub Actions.

- **File**: `.github/workflows/ci.yml`
- **Stages**:
  1. **Frontend**: Install dependencies -> Lint -> Build
  2. **Server**: Install dependencies -> (Tests placeholder)
  3. **Docker Build**: Build and tag Docker images (if previous stages pass)

## 3. Monitoring & Observability

### Metrics (Prometheus)
- **Endpoint**: `/metrics` (Server)
- **Library**: `prom-client`
- **Standard Metrics**: CPU, Memory, Event Loop Lag, HTTP Request Duration
- **Scraper**: Prometheus (configured in `docker-compose.yml`)

### Logging (Winston)
- **Library**: `winston`
- **Outputs**:
  - Console (Development)
  - `logs/combined.log` (All logs)
  - `logs/error.log` (Error level only)
- **Format**: JSON structured logging with timestamps

### Health Checks
- **Endpoint**: `/health`
- **Response**: `{"status": "healthy", "timestamp": "..."}`
- **Usage**: Used by Docker Healthcheck and AWS ALB Target Group

## 4. Local Development

### Prerequisites
- Docker & Docker Compose
- Node.js 18+

### Running the Stack
```bash
# Start all services (Frontend, Backend, Prometheus, Grafana)
docker-compose up --build
```

### Access Points
- **Frontend**: http://localhost:80
- **Backend**: http://localhost:3000
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (Default login: admin/admin)

## 5. Deployment Procedures

### Manual Deployment (Terraform)
1. Initialize Terraform:
   ```bash
   cd terraform
   terraform init
   ```
2. Review Plan:
   ```bash
   terraform plan
   ```
3. Apply Infrastructure:
   ```bash
   terraform apply
   ```

### Operational Tasks
- **View Logs**: Check `server/logs/` or use CloudWatch (in production)
- **Scale Services**: Adjust `desired_count` in Terraform ECS resource
