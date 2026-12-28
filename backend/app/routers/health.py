"""Health check endpoints."""

from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/")
async def root():
    return {"message": "SmartHire ATS API is running", "version": "2.0.0"}


@router.get("/health")
async def health_check():
    return {"status": "healthy"}
