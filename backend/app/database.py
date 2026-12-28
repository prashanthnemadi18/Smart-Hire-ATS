"""Async MongoDB connection management and index initialization."""

from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo import ASCENDING, IndexModel

from app.config import get_settings

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


async def connect_to_database() -> AsyncIOMotorDatabase:
    """Create the Motor client and ensure required indexes exist."""
    global _client, _db
    settings = get_settings()
    _client = AsyncIOMotorClient(settings.mongo_url)
    _db = _client[settings.db_name]
    await _ensure_indexes(_db)
    return _db


async def _ensure_indexes(db: AsyncIOMotorDatabase) -> None:
    await db.users.create_indexes([
        IndexModel([("id", ASCENDING)], unique=True, name="uniq_user_id"),
        IndexModel([("email", ASCENDING)], unique=True, name="uniq_user_email"),
    ])
    await db.jobs.create_indexes([
        IndexModel([("id", ASCENDING)], unique=True, name="uniq_job_id"),
        IndexModel([("hr_id", ASCENDING)], name="idx_jobs_hr_id"),
        IndexModel([("status", ASCENDING), ("created_at", -1)], name="idx_jobs_status_created"),
    ])
    await db.applications.create_indexes([
        IndexModel([("id", ASCENDING)], unique=True, name="uniq_application_id"),
        IndexModel(
            [("job_id", ASCENDING), ("candidate_id", ASCENDING)],
            unique=True,
            name="uniq_application_job_candidate",
        ),
        IndexModel([("candidate_id", ASCENDING), ("applied_at", -1)], name="idx_apps_candidate"),
        IndexModel([("job_id", ASCENDING), ("match_score", -1)], name="idx_apps_job_score"),
    ])


async def close_database_connection() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
        _client = None
        _db = None


def get_database() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("Database has not been initialized.")
    return _db
