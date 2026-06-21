from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "downloader_tasks",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND
)

def dispatch_download_task(url: str, filename: str = None, speed_limit: int = 0):
    """Enqueues media extraction task on Celery worker queue."""
    task = celery_app.send_task(
        "tasks.download_media",
        args=[url, filename, speed_limit]
    )
    return task.id
