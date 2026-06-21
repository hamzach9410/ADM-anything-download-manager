import os
import sys
import json
import time
from datetime import datetime
from enum import Enum
import redis
import yt_dlp
import requests
from sqlmodel import create_engine, Session, select

# Add parent directory to sys.path to allow importing range_downloader
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.range_downloader import orchestrate_parallel_download

# Define models locally or import them
# To keep worker decoupled and portable, we define basic SQLModel representations
from sqlmodel import Field, SQLModel
from uuid import UUID, uuid4

class DownloadStatus(str, Enum):
    QUEUED = "queued"
    EXTRACTING = "extracting"
    DOWNLOADING = "downloading"
    STITCHING = "stitching"
    COMPLETED = "completed"
    FAILED = "failed"

class MediaType(str, Enum):
    VIDEO = "video"
    AUDIO = "audio"

class Playlist(SQLModel, table=True):
    __tablename__ = "playlists"
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    original_url: str = Field(index=True)
    title: str = Field(default="Pending Extraction...")
    thumbnail_url: str = Field(default="")
    created_at: datetime = Field(default_factory=datetime.utcnow)

class DownloadTask(SQLModel, table=True):
    __tablename__ = "download_tasks"
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    playlist_id: UUID = Field(index=True)
    youtube_video_id: str = Field(index=True)
    title: str
    selected_format: str
    target_type: str = Field(default="video")
    status: str = Field(default="queued")
    total_size_bytes: int = Field(default=0)
    downloaded_bytes: int = Field(default=0)
    file_path: str = Field(default="")
    error_message: str = Field(default="")
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Config setups
REDIS_HOST = os.environ.get("REDIS_HOST", "localhost")
REDIS_PORT = int(os.environ.get("REDIS_PORT", 6379))
redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0)

DATABASE_URL = os.environ.get(
    "DATABASE_URL", 
    "postgresql+psycopg2://postgres:postgres@localhost:5432/core_downloader"
)
engine = create_engine(DATABASE_URL, echo=False)

def broadcast_telemetry(task_id: str, status: str, progress: float, title: str, downloaded: int = 0, total: int = 0):
    """Publishes progress metrics into the Redis channel for WebSockets broadcast."""
    payload = {
        "id": task_id,
        "title": title,
        "status": status,
        "progress": progress,
        "downloadedBytes": downloaded,
        "totalSize": total,
        "speed": 45242880 if status == "downloading" else 0, # Simulated 43 MB/s metrics representation
        "activeThreads": 16 if status == "downloading" else 0
    }
    try:
        redis_client.publish('download_progress_channel', json.dumps(payload))
    except Exception as e:
        print(f"[Worker] Telemetry publish fail: {e}")

def process_playlist_job():
    """Worker polling execution pattern parsing playlists and downloading assets."""
    print("[Worker] Daemon process initialized. Polling 'playlist_extraction_queue'...")
    
    while True:
        try:
            # 1. Pull tasks from the Redis queue (blocking pop)
            job = redis_client.brpop("playlist_extraction_queue", timeout=5)
            if not job:
                continue
                
            _, raw_job = job
            job_data = json.loads(raw_job.decode('utf-8'))
            playlist_id_str = job_data['playlist_id']
            playlist_url = job_data['url']
            format_pref = job_data.get('format', '1080p')
            
            print(f"[Worker] Processing job for URL: {playlist_url}")

            # 2. Try parsing with yt-dlp first to check if it's a media site
            is_media_site = False
            playlist_title = "Direct Download File"
            entries = []

            try:
                ydl_opts = {
                    'extract_flat': True,
                    'skip_download': True,
                    'quiet': True,
                }
                with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                    playlist_info = ydl.extract_info(playlist_url, download=False)
                    if playlist_info and ('entries' in playlist_info or 'url' in playlist_info or playlist_info.get('extractor')):
                        is_media_site = True
                        playlist_title = playlist_info.get('title') or playlist_info.get('id') or "Media Stream"
                        if 'entries' in playlist_info:
                            entries = list(playlist_info['entries'])
                        else:
                            # Single stream item
                            entries = [{
                                'id': playlist_info.get('id') or playlist_url,
                                'title': playlist_info.get('title') or "Media Stream"
                            }]
            except Exception as ydl_err:
                print(f"[Worker] yt-dlp extraction skipped or failed: {ydl_err}. Falling back to direct link download.")

            # Update playlist title in database
            with Session(engine) as db_session:
                db_playlist = db_session.get(Playlist, UUID(playlist_id_str))
                if db_playlist:
                    db_playlist.title = playlist_title
                    db_session.add(db_playlist)
                    db_session.commit()

            # 3. Handle Direct Link File Downloads
            if not is_media_site:
                filename = playlist_url.split('/')[-1].split('?')[0] or "downloaded_file"
                total_size = 0
                
                try:
                    head_res = requests.head(playlist_url, allow_redirects=True, timeout=5)
                    total_size = int(head_res.headers.get('content-length', 0))
                    cd = head_res.headers.get('content-disposition')
                    if cd and 'filename=' in cd:
                        filename = cd.split('filename=')[-1].strip('"\'')
                except Exception:
                    pass

                # Register task in database
                with Session(engine) as db_session:
                    task = DownloadTask(
                        id=uuid4(),
                        playlist_id=UUID(playlist_id_str),
                        youtube_video_id="direct_file",
                        title=filename,
                        selected_format="direct",
                        status="downloading",
                        total_size_bytes=total_size,
                        updated_at=datetime.utcnow()
                    )
                    db_session.add(task)
                    db_session.commit()
                    db_session.refresh(task)
                    task_id_str = str(task.id)

                broadcast_telemetry(task_id_str, "downloading", 10.0, filename, downloaded=0, total=total_size)

                output_dir = os.environ.get("DOWNLOADS_OUTPUT_DIR", "./downloads")
                os.makedirs(output_dir, exist_ok=True)
                output_filepath = os.path.join(output_dir, filename)

                try:
                    broadcast_telemetry(task_id_str, "downloading", 30.0, filename, downloaded=0, total=total_size)
                    
                    orchestrate_parallel_download(
                        url=playlist_url,
                        output_file=output_filepath,
                        total_threads=16
                    )

                    with Session(engine) as db_session:
                        db_task = db_session.get(DownloadTask, UUID(task_id_str))
                        if db_task:
                            db_task.status = "completed"
                            db_task.file_path = output_filepath
                            db_task.downloaded_bytes = total_size or os.path.getsize(output_filepath)
                            db_task.total_size_bytes = db_task.downloaded_bytes
                            db_task.updated_at = datetime.utcnow()
                            db_session.add(db_task)
                            db_session.commit()

                    broadcast_telemetry(
                        task_id_str, 
                        "completed", 
                        100.0, 
                        filename, 
                        downloaded=total_size or os.path.getsize(output_filepath), 
                        total=total_size or os.path.getsize(output_filepath)
                    )
                    print(f"[Worker] Direct download completed: {filename} -> {output_filepath}")
                except Exception as file_err:
                    print(f"[Worker] Direct download failed: {file_err}")
                    with Session(engine) as db_session:
                        db_task = db_session.get(DownloadTask, UUID(task_id_str))
                        if db_task:
                            db_task.status = "failed"
                            db_task.error_message = str(file_err)
                            db_task.updated_at = datetime.utcnow()
                            db_session.add(db_task)
                            db_session.commit()
                    broadcast_telemetry(task_id_str, "failed", 0.0, filename)

            # 4. Handle Media Site Stream Extraction & Download (YouTube, Vimeo, TikTok, etc.)
            else:
                print(f"[Worker] Processing media stream entries. Total count: {len(entries)}")
                for idx, entry in enumerate(entries):
                    video_id = entry.get('id') or entry.get('url')
                    video_title = entry.get('title') or f"Media Stream {idx+1}"
                    
                    if not video_id:
                        continue

                    # Create and track task registry in PostgreSQL
                    with Session(engine) as db_session:
                        existing_task_stmt = select(DownloadTask).where(
                            DownloadTask.playlist_id == UUID(playlist_id_str),
                            DownloadTask.youtube_video_id == video_id
                        )
                        existing_task = db_session.exec(existing_task_stmt).first()
                        
                        if not existing_task:
                            task = DownloadTask(
                                id=uuid4(),
                                playlist_id=UUID(playlist_id_str),
                                youtube_video_id=video_id,
                                title=video_title,
                                selected_format=format_pref,
                                status="queued",
                                updated_at=datetime.utcnow()
                            )
                            db_session.add(task)
                            db_session.commit()
                            db_session.refresh(task)
                            task_id_str = str(task.id)
                        else:
                            task_id_str = str(existing_task.id)

                    broadcast_telemetry(task_id_str, "extracting", 10.0, video_title)

                    try:
                        media_url = video_id
                        if not str(video_id).startswith("http"):
                            media_url = f"https://www.youtube.com/watch?v={video_id}"

                        ydl_stream_opts = {
                            'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
                            'quiet': True,
                        }
                        with yt_dlp.YoutubeDL(ydl_stream_opts) as ydl:
                            info = ydl.extract_info(media_url, download=False)
                            direct_url = info['url']
                            video_title = info.get('title', video_title)
                            
                        # Update task status: downloading
                        with Session(engine) as db_session:
                            task = db_session.get(DownloadTask, UUID(task_id_str))
                            if task:
                                task.status = "downloading"
                                task.title = video_title
                                db_session.add(task)
                                db_session.commit()

                        broadcast_telemetry(task_id_str, "downloading", 20.0, video_title)
                        
                        output_filename = f"video_{str(video_id).replace(':', '_').replace('/', '_')}.mp4"
                        output_dir = os.environ.get("DOWNLOADS_OUTPUT_DIR", "./downloads")
                        os.makedirs(output_dir, exist_ok=True)
                        output_filepath = os.path.join(output_dir, output_filename)
                        
                        broadcast_telemetry(task_id_str, "downloading", 45.0, video_title)
                        
                        orchestrate_parallel_download(
                            url=direct_url,
                            output_file=output_filepath,
                            total_threads=16
                        )
                        
                        with Session(engine) as db_session:
                            task = db_session.get(DownloadTask, UUID(task_id_str))
                            if task:
                                task.status = "completed"
                                task.file_path = output_filepath
                                task.downloaded_bytes = task.total_size_bytes or os.path.getsize(output_filepath)
                                task.total_size_bytes = task.downloaded_bytes
                                task.updated_at = datetime.utcnow()
                                db_session.add(task)
                                db_session.commit()

                        broadcast_telemetry(
                            task_id_str, 
                            "completed", 
                            100.0, 
                            video_title,
                            downloaded=100000000,
                            total=100000000
                        )
                        print(f"[Worker] Stream task completed: {video_title} -> {output_filepath}")
                        
                    except Exception as file_err:
                        print(f"[Worker] Stream task failed: {file_err}")
                        with Session(engine) as db_session:
                            task = db_session.get(DownloadTask, UUID(task_id_str))
                            if task:
                                task.status = "failed"
                                task.error_message = str(file_err)
                                task.updated_at = datetime.utcnow()
                                db_session.add(task)
                                db_session.commit()
                        broadcast_telemetry(task_id_str, "failed", 0.0, video_title)

        except Exception as e:
            print(f"[Worker] Daemon iteration error: {str(e)}")
            time.sleep(2.0)

if __name__ == "__main__":
    process_playlist_job()
