import asyncio
import json
import redis
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router
from app.core.config import settings
from app.core.database import create_db_and_tables

app = FastAPI(title=settings.PROJECT_NAME)

# Enable CORS for Next.js web application
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Restrict to frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routes
app.include_router(api_router, prefix=settings.API_V1_STR)

# Redis client configuration
redis_client = redis.Redis(
    host=settings.REDIS_HOST,
    port=settings.REDIS_PORT,
    db=0
)

# Connection Manager for WebSockets
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast_frame(self, message_str: str):
        # Create a copy of the connection list to iterate safely
        connections = list(self.active_connections)
        for connection in connections:
            try:
                await connection.send_text(message_str)
            except Exception:
                # Clear broken connection
                self.disconnect(connection)

manager = ConnectionManager()

async def redis_pubsub_listener():
    """Listens to the Redis PubSub channel and broadcasts to all WebSocket sessions."""
    pubsub = redis_client.pubsub()
    
    # Try subscribing. Wrap in retry logic for startup delay resilience
    while True:
        try:
            pubsub.subscribe('download_progress_channel')
            print("[Gateway] Subscribed to Redis channel 'download_progress_channel'")
            break
        except redis.RedisError as e:
            print(f"[Gateway] Failed to connect to Redis PubSub, retrying in 2s: {e}")
            await asyncio.sleep(2.0)
            
    while True:
        try:
            # Fetch message with timeout to avoid blocking thread event loops
            message = pubsub.get_message(ignore_subscribe_messages=True, timeout=0.1)
            if message and message['type'] == 'message':
                data = message['data'].decode('utf-8')
                
                # Forward progress JSON frame to WebSocket pool
                await manager.broadcast_frame(data)
        except Exception as err:
            # Print error and retry connection if needed
            print(f"[Gateway] Telemetry listener exception: {str(err)}")
            await asyncio.sleep(0.5)
        await asyncio.sleep(0.05) # 50ms interval prevents event loop starvation

@app.on_event("startup")
async def startup_event():
    # 1. Initialize PostgreSQL schemas automatically on startup
    try:
        create_db_and_tables()
        print("[Gateway] PostgreSQL database schemas verified.")
    except Exception as e:
        print(f"[Gateway] Database connection failed: {e}. Running offline mode.")

    # 2. Launch background telemetry pubsub broker task
    asyncio.create_task(redis_pubsub_listener())

@app.websocket("/ws")
async def websocket_telemetry_endpoint(websocket: WebSocket):
    """Client socket lane to receive live telemetry frames."""
    await manager.connect(websocket)
    try:
        # Keep connection open. Read/write triggers
        while True:
            # Receive heartbeat or control inputs
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
