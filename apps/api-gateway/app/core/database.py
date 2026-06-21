from app.core.config import settings
from sqlmodel import SQLModel, create_engine, Session
from typing import Generator

# Load postgres credentials from settings config
DATABASE_URL = settings.DATABASE_URL

# Engine connection pool
engine = create_engine(
    DATABASE_URL, 
    echo=False, 
    pool_pre_ping=True
)

def create_db_and_tables():
    """Initializes and builds schema tables inside PostgreSQL."""
    SQLModel.metadata.create_all(engine)

def get_session() -> Generator[Session, None, None]:
    """Retrieves an active scoped transaction database session context."""
    with Session(engine) as session:
        yield session
