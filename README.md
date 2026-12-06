# TaskFlow — 3-Tier MERN Stack with Multi-Stage Docker

A clean, production-structured **3-tier MERN stack** application (**MongoDB**, **Express**, **React**, **Node.js**) orchestrated with **multi-stage Dockerfiles** and **Docker Compose**.

## Architecture

1. **Presentation Tier (`client/`)**
   - React 18 + Vite single-page application.
   - Multi-stage `client/Dockerfile`: builds static assets in `node:20-alpine` and serves them via `nginx:1.27-alpine`, reverse-proxying `/api/*` requests to `http://server:5000/api/`.
2. **Application / API Tier (`server/`)**
   - Node.js 20 + Express + Mongoose REST API with `helmet`, `cors`, `morgan`, input validation, and graceful shutdown.
   - Multi-stage `server/Dockerfile`: isolates production dependencies (`npm ci --omit=dev`), runs as the non-root `node` user, and exposes `/api/health`.
3. **Data Tier (`mongo/`)**
   - MongoDB 7 (`mongo:7-jammy`) persisted on a named Docker volume (`mongo_data`) and seeded on first boot via `mongo/init-seed.js`.

## Project Structure

```text
.
├── client/
│   ├── Dockerfile          # Multi-stage React/Vite -> Nginx build
│   ├── nginx.conf          # SPA fallback + /api reverse proxy
│   ├── package.json
│   └── src/
├── server/
│   ├── Dockerfile          # Multi-stage Node.js production build
│   ├── package.json
│   ├── src/
│   └── tests/
├── mongo/
│   └── init-seed.js        # First-boot sample data
├── docker-compose.yml      # 3-tier orchestration with healthchecks
└── .env.example
```

## Running with Docker Compose

```bash
cp .env.example .env
docker compose up --build -d
```

- **Frontend (Nginx):** http://localhost:3000
- **Backend API:** http://localhost:5000/api/health
- **MongoDB:** `localhost:27017`

To stop and remove containers (keeping MongoDB data volume):

```bash
docker compose down
```

## Running Locally (Without Docker)

Ensure a local MongoDB instance is running on `mongodb://localhost:27017/mern_tasks`.

**1. Start the Backend (`server/`):**

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

**2. Start the Frontend (`client/`):**

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 (Vite proxies `/api` requests to `http://localhost:5000`).

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service & MongoDB connection health check |
| `GET` | `/api/tasks` | List tasks (supports `status`, `priority`, `search`) + summary counts |
| `GET` | `/api/tasks/:id` | Fetch a single task by ID |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/:id` | Update task fields |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Tests

```bash
cd server
npm test
```
