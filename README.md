# NETFIX AI - Network Monitoring and Prediction System

## Problem Statement
Network monitoring often relies on reactive alerts that notify engineers only *after* a failure has occurred. Moreover, troubleshooting these failures involves looking at raw logs and metrics, which can be time-consuming and complex to interpret during high-pressure outages.

## Solution
**NETFIX AI** is a proactive network monitoring and root cause analysis tool powered by an event-driven microservices architecture. It ingests simulated network telemetry data (Latency, Packet Loss, Bandwidth) in real-time, pushes it to an asynchronous task queue, and analyzes the metrics using an AI Worker service. 

It predicts failures before they become catastrophic and generates human-readable explanations pinpointing the exact issues (e.g. "Bandwidth saturated, potential DDoS").

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, Recharts
- **Backend API**: Node.js, Express, JSON Web Tokens (JWT)
- **Worker Service**: Node.js, BullMQ
- **Message Queue**: Redis
- **Database**: MongoDB (Mongoose)
- **Observability**: Prometheus (prom-client) & Grafana
- **Containerization**: Docker & Docker Compose

## Architecture Design

- **Event-Driven**: The backend only pushes jobs to Redis to ensure high throughput. The worker consumes the jobs asynchronously, leaving the backend unblocked.
- **Microservices**: Separation of concerns between API, Worker, Database, and Cache.
- **Security**: Complete JWT authentication, MFA verification via mock OTP, and hashed passwords in MongoDB.
- **Singleton DB Pattern**: DB connection is managed as a singleton to avoid establishing multiple redundant connections per request.

## How to Run Locally

### Prerequisites
- Docker
- Docker Compose

### Steps
1. Navigate to the root directory `netfix-ai`.
2. Run the application stack:
   ```bash
   docker-compose up --build
   ```
3. **Frontend Dashboard**: Open your browser at `http://localhost:3000`
4. **Grafana Metrics**: Open `http://localhost:3001` (Credentials: `admin` / `admin`).

### Usage
- Register an account on the login page.
- Check the console/alert for the Mock MFA OTP.
- Enter the OTP to access the dashboard.
- Click **"Simulate Anomaly"** to inject a spike in network traffic, and watch the background AI Worker instantly pick it up, analyze it, and return a human-readable prediction on the dashboard.
