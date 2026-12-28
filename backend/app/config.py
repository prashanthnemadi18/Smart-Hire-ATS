"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List
import os

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

WEAK_JWT_SECRETS = {
    "",
    "smart-hire-secret-key-2024",
    "your_secret_key_here",
    "changeme",
    "secret",
}


class Settings:
    """Typed runtime settings with safe validation."""

    def __init__(self) -> None:
        self.app_name: str = os.environ.get("APP_NAME", "SmartHire ATS API")
        self.environment: str = os.environ.get("ENVIRONMENT", "development").lower()
        self.mongo_url: str = os.environ.get("MONGO_URL", "").strip()
        self.db_name: str = os.environ.get("DB_NAME", "smarthire_db").strip()
        self.jwt_secret: str = os.environ.get("JWT_SECRET", "").strip()
        self.jwt_algorithm: str = "HS256"
        self.jwt_expiration_hours: int = int(os.environ.get("JWT_EXPIRATION_HOURS", "24"))
        self.max_resume_size_bytes: int = int(os.environ.get("MAX_RESUME_SIZE_MB", "5")) * 1024 * 1024
        self.cors_origins: List[str] = [
            origin.strip()
            for origin in os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",")
            if origin.strip()
        ]

        self._validate()

    def _validate(self) -> None:
        if not self.mongo_url:
            raise ValueError("MONGO_URL environment variable is required.")

        if not self.jwt_secret:
            raise ValueError("JWT_SECRET environment variable is required.")

        if self.environment == "production":
            if self.jwt_secret in WEAK_JWT_SECRETS or len(self.jwt_secret) < 32:
                raise ValueError(
                    "JWT_SECRET must be a strong secret (at least 32 characters) in production."
                )
            if "*" in self.cors_origins:
                raise ValueError("CORS_ORIGINS must not contain '*' in production.")


@lru_cache()
def get_settings() -> Settings:
    return Settings()
