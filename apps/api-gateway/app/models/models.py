from datetime import datetime
from enum import Enum
from typing import List, Optional
from uuid import UUID, uuid4
from sqlmodel import Field, Relationship, SQLModel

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
    original_url: str = Field(index=True, unique=True)
    title: Optional[str] = Field(default=None)
    thumbnail_url: Optional[str] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    tasks: List["DownloadTask"] = Relationship(back_populates="playlist", cascade_delete=True)

class DownloadTask(SQLModel, table=True):
    __tablename__ = "download_tasks"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    playlist_id: Optional[UUID] = Field(default=None, foreign_key="playlists.id", index=True)
    youtube_video_id: str = Field(index=True, max_length=50)
    title: str
    selected_format: str
    target_type: MediaType = Field(default=MediaType.VIDEO)
    status: DownloadStatus = Field(default=DownloadStatus.QUEUED, index=True)
    total_size_bytes: int = Field(default=0)
    downloaded_bytes: int = Field(default=0)
    file_path: Optional[str] = Field(default=None)
    error_message: Optional[str] = Field(default=None)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    playlist: Optional[Playlist] = Relationship(back_populates="tasks")
