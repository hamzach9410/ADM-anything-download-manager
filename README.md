# ADM — Anything Download Manager

A full-stack, enterprise-grade concurrent download manager that supports YouTube, direct file links, HLS streams, and any media site supported by yt-dlp. Built as a monorepo with a modern Next.js dashboard, FastAPI backend, multi-threaded download engine, Electron desktop client, and a Chrome/Edge browser extension.

---

## Architecture Overview

```
ADM/
├── apps/
│   ├── api-gateway/          # FastAPI backend — REST API + WebSocket telemetry
│   ├── processing-engine/    # Python worker — yt-dlp extraction + parallel downloader
│   ├── web-frontend/         # Next.js 16 dashboard UI
│   ├── desktop-app/          # Electron wrapper for the web frontend
│   └── browser-extension/    # Chrome/Edge Manifest V3 extension
└── docker/                   # Docker Compose + Dockerfiles for all services
```

---

## Tech Stack

| Layer              | Technology                              |
|--------------------|------------------------------------------|
| Frontend           | Next.js 16, React 19, Tailwind CSS v4, Zustand |
| API Gateway        | FastAPI, Uvicorn, WebSockets, SQLModel   |
| Processing Engine  | Python, yt-dlp, Redis, ThreadPoolExecutor |
| Database           | PostgreSQL 16                            |
| Message Broker     | Redis 7 (Queue + PubSub)                 |
| Desktop Client     | Electron 30                              |
| Browser Extension  | Chrome/Edge Manifest V3                  |
| Containerization   | Docker, Docker Compose                   |

---

## How It Works

```
Browser Extension / Web UI
        │
        ▼
  API Gateway (FastAPI :8000)
  ├── POST /v1/download  →  pushes job to Redis Queue
  ├── GET  /v1/downloads →  returns all tasks from PostgreSQL
  ├── GET  /v1/health    →  checks DB + Redis status
  ├── POST /v1/settings  →  saves config to Redis
  └── WS   /ws           →  live telemetry broadcast
        │
        ▼
  Processing Engine Worker (polls Redis Queue)
  ├── yt-dlp extracts media stream URLs
  ├── Multi-threaded HTTP Range Downloader (16 threads/file)
  ├── Stitches chunks into final file
  └── Publishes progress to Redis PubSub → Gateway → WebSocket → UI
        │
        ▼
  PostgreSQL (persistent task registry)
  Redis (job queue + pubsub + settings cache)
```

---

## Features

- **Multi-threaded downloads** — splits files into chunks and downloads in parallel via HTTP Range requests
- **YouTube & media sites** — powered by yt-dlp, supports YouTube, Vimeo, TikTok, and 1000+ sites
- **Direct file downloads** — any HTTP/HTTPS direct link (ISO, MKV, EXE, ZIP, etc.)
- **Live progress telemetry** — real-time WebSocket updates streamed to the dashboard
- **Persistent history** — all tasks stored in PostgreSQL, loaded on dashboard startup
- **Browser extension** — right-click any link or page → "Send to Core Downloader"
- **Desktop app** — Electron wrapper with auto browser extension registration on Windows
- **Configurable** — set concurrent downloads, threads per file, and global speed cap

---

## Quick Start (Docker)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Run everything with one command

```bash
docker compose -f docker/docker-compose.yml up --build
```

This starts:
| Service            | URL / Port               |
|--------------------|--------------------------|
| Web Dashboard      | http://localhost:3000    |
| API Gateway        | http://localhost:8000    |
| API Docs (Swagger) | http://localhost:8000/docs |
| PostgreSQL         | localhost:5432           |
| Redis              | localhost:6379           |

### Stop all services

```bash
docker compose -f docker/docker-compose.yml down
```

### Stop and remove all data volumes

```bash
docker compose -f docker/docker-compose.yml down -v
```

---

## Local Development (Without Docker)

### 1. Start infrastructure (Redis + PostgreSQL)

```bash
docker compose -f docker/docker-compose.yml up db redis
```

### 2. API Gateway

```bash
cd apps/api-gateway
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Processing Engine Worker

```bash
cd apps/processing-engine
pip install -r requirements.txt
python tasks/tasks.py
```

### 4. Web Frontend

```bash
cd apps/web-frontend
npm install
npm run dev
```
Open http://localhost:3000

### 5. Desktop App (optional)

```bash
cd apps/desktop-app
npm install
npm start
```
> The Electron app loads the Next.js frontend at http://localhost:3000

---

## Browser Extension Setup

1. Open Chrome or Edge and go to `chrome://extensions`
2. Enable **Developer Mode**
3. Click **Load unpacked**
4. Select the `apps/browser-extension/` folder
5. The extension icon will appear in your toolbar

> On Windows, the Electron desktop app auto-registers the extension via registry injection.

---

## Environment Variables

The docker-compose sets all defaults automatically. For local dev, you can override:

| Variable              | Default                          | Description                  |
|-----------------------|----------------------------------|------------------------------|
| `REDIS_HOST`          | `localhost`                      | Redis host                   |
| `REDIS_PORT`          | `6379`                           | Redis port                   |
| `DB_USER`             | `postgres`                       | PostgreSQL user               |
| `DB_PASSWORD`         | `postgres`                       | PostgreSQL password           |
| `DB_HOST`             | `localhost`                      | PostgreSQL host               |
| `DB_PORT`             | `5432`                           | PostgreSQL port               |
| `DB_NAME`             | `core_downloader`                | PostgreSQL database name      |
| `DOWNLOADS_OUTPUT_DIR`| `./downloads`                    | Where files are saved         |

---

## API Reference

| Method | Endpoint           | Description                              |
|--------|--------------------|------------------------------------------|
| GET    | `/v1/health`       | Check DB and Redis connectivity          |
| POST   | `/v1/download`     | Enqueue a new download (URL + format)    |
| GET    | `/v1/downloads`    | List all download tasks                  |
| POST   | `/v1/settings`     | Update concurrency/speed settings        |
| GET    | `/v1/settings`     | Get current settings                     |
| WS     | `/ws`              | WebSocket for live progress telemetry    |

### POST /v1/download

```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "format_preference": "1080p"
}
```

---

## Project Structure

```
apps/
├── api-gateway/
│   ├── app/
│   │   ├── api/routes.py         # All REST endpoints
│   │   ├── core/config.py        # Settings via pydantic-settings
│   │   ├── core/database.py      # SQLModel engine + session
│   │   ├── models/models.py      # Playlist + DownloadTask models
│   │   └── main.py               # FastAPI app + WebSocket + Redis PubSub
│   └── requirements.txt
│
├── processing-engine/
│   ├── tasks/tasks.py            # Worker daemon — extraction + download loop
│   ├── utils/range_downloader.py # Multi-threaded HTTP range downloader
│   └── requirements.txt
│
├── web-frontend/
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages
│   │   ├── components/           # Sidebar, DownloadGrid, WebSocketProvider
│   │   └── store/                # Zustand global state store
│   └── package.json
│
├── desktop-app/
│   ├── main.js                   # Electron main process
│   ├── preload.js                # Context bridge
│   └── package.json
│
└── browser-extension/
    ├── manifest.json             # Manifest V3
    ├── background.js             # Service worker — context menu handler
    ├── popup.html / popup.js     # Extension popup UI
    └── styles.css
```

---

## License

MIT
