import json
import redis
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, HttpUrl
from sqlmodel import Session, select
from typing import List, Optional
from app.core.config import settings
from app.core.database import get_session
from app.models.models import Playlist, DownloadTask, DownloadStatus, MediaType

router = APIRouter()

# Redis connection client
redis_client = redis.Redis(
    host=settings.REDIS_HOST, 
    port=settings.REDIS_PORT, 
    db=0
)

class PlaylistRequest(BaseModel):
    url: str
    format_preference: Optional[str] = "1080p"

class SettingsUpdateRequest(BaseModel):
    max_concurrent_downloads: Optional[int] = 5
    max_threads_per_download: Optional[int] = 16
    global_speed_limit: Optional[int] = 0

@router.get("/health")
def health_check(session: Session = Depends(get_session)):
    """Validates DB and Cache system components state."""
    db_ok = False
    redis_ok = False
    try:
        session.execute(select(1))
        db_ok = True
    except Exception:
        pass
        
    try:
        redis_client.ping()
        redis_ok = True
    except Exception:
        pass

    return {
        "status": "ok" if (db_ok and redis_ok) else "degraded",
        "database": "connected" if db_ok else "disconnected",
        "redis": "connected" if redis_ok else "disconnected"
    }

@router.post("/download", status_code=status.HTTP_202_ACCEPTED)
def enqueue_playlist_download(payload: PlaylistRequest, session: Session = Depends(get_session)):
    """
    Validates URL, registers playlist record in DB, and pushes 
    asynchronous task task_payload to Redis Stream extraction queue.
    """
    url_str = payload.url.strip()
    
    # 1. Quick validation checks
    if not (url_str.startswith("http://") or url_str.startswith("https://")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Invalid protocol. Target URL must start with http:// or https://"
        )

    try:
        # 2. Query or create Playlist DB registry
        statement = select(Playlist).where(Playlist.original_url == url_str)
        playlist = session.exec(statement).first()
        
        if not playlist:
            playlist = Playlist(original_url=url_str, title="Pending Extraction...")
            session.add(playlist)
            session.commit()
            session.refresh(playlist)

        # 3. Form task payload
        task_payload = {
            "playlist_id": str(playlist.id),
            "url": url_str,
            "format": payload.format_preference
        }
        
        # 4. Enqueue task inside Redis Stream Queue list
        redis_client.lpush("playlist_extraction_queue", json.dumps(task_payload))
        
        return {
            "status": "accepted",
            "playlist_id": playlist.id,
            "message": "Playlist extraction pipeline initialized."
        }
    except redis.RedisError as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Task broker assignment error: {str(err)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal database exception occurred: {str(e)}"
        )

@router.get("/downloads")
def get_download_tasks(session: Session = Depends(get_session)):
    """Retrieves all consolidated download task records from database."""
    statement = select(DownloadTask).order_by(DownloadTask.updated_at.desc())
    tasks = session.exec(statement).all()
    return tasks

@router.post("/settings")
def update_settings(payload: SettingsUpdateRequest):
    """Saves settings configuration limits into Redis parameters cache."""
    try:
        redis_client.set("config_max_concurrent_downloads", payload.max_concurrent_downloads)
        redis_client.set("config_max_threads_per_download", payload.max_threads_per_download)
        redis_client.set("config_global_speed_limit", payload.global_speed_limit)
        return {"status": "success", "message": "Global system parameters synchronized."}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail=f"Cache write error: {str(e)}"
        )

@router.get("/settings")
def get_settings():
    """Retrieves config thresholds settings from Redis."""
    try:
        return {
            "max_concurrent_downloads": int(redis_client.get("config_max_concurrent_downloads") or 5),
            "max_threads_per_download": int(redis_client.get("config_max_threads_per_download") or 16),
            "global_speed_limit": int(redis_client.get("config_global_speed_limit") or 0)
        }
    except Exception:
        return {
            "max_concurrent_downloads": 5,
            "max_threads_per_download": 16,
            "global_speed_limit": 0
        }
