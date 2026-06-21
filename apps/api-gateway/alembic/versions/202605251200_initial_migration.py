"""Initial migration

Revision ID: 202605251200
Revises: 
Create Date: 2026-05-25 12:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
import sqlmodel

# revision identifiers, used by Alembic.
revision: str = '202605251200'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create playlists table
    op.create_table(
        'playlists',
        sa.Column('id', sqlmodel.sql.sqltypes.GUID(), nullable=False),
        sa.Column('original_url', sa.String(), nullable=False),
        sa.Column('title', sa.String(), nullable=True),
        sa.Column('thumbnail_url', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_playlists_original_url'), 'playlists', ['original_url'], unique=True)

    # 2. Create download_tasks table
    op.create_table(
        'download_tasks',
        sa.Column('id', sqlmodel.sql.sqltypes.GUID(), nullable=False),
        sa.Column('playlist_id', sqlmodel.sql.sqltypes.GUID(), nullable=True),
        sa.Column('youtube_video_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(), nullable=False),
        sa.Column('selected_format', sa.String(), nullable=False),
        sa.Column('target_type', sa.String(), nullable=False),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('total_size_bytes', sa.BigInteger(), nullable=False),
        sa.Column('downloaded_bytes', sa.BigInteger(), nullable=False),
        sa.Column('file_path', sa.String(), nullable=True),
        sa.Column('error_message', sa.String(), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['playlist_id'], ['playlists.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_download_tasks_playlist_id'), 'download_tasks', ['playlist_id'], unique=False)
    op.create_index(op.f('ix_download_tasks_youtube_video_id'), 'download_tasks', ['youtube_video_id'], unique=False)
    op.create_index(op.f('ix_download_tasks_status'), 'download_tasks', ['status'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_download_tasks_status'), table_name='download_tasks')
    op.drop_index(op.f('ix_download_tasks_youtube_video_id'), table_name='download_tasks')
    op.drop_index(op.f('ix_download_tasks_playlist_id'), table_name='download_tasks')
    op.drop_table('download_tasks')
    
    op.drop_index(op.f('ix_playlists_original_url'), table_name='playlists')
    op.drop_table('playlists')
