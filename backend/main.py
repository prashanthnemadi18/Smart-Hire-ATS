"""FastAPI application factory and entry point."""

from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

from app.config import get_settings
from app.database import close_database_connection, connect_to_database
from app.routers import applications, auth, candidate, health, hr, jobs


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await connect_to_database()
    yield
    await close_database_connection()


def create_app() -> FastAPI:
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        version="2.0.0",
        lifespan=lifespan,
    )

    api_router = APIRouter(prefix="/api")
    api_router.include_router(health.router)
    api_router.include_router(auth.router)
    api_router.include_router(candidate.router)
    api_router.include_router(jobs.router)
    api_router.include_router(applications.router)
    api_router.include_router(hr.router)

    application.include_router(api_router)

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
        expose_headers=["Content-Disposition"],
    )

    @application.exception_handler(Exception)
    async def unhandled_exception_handler(_request: Request, _exc: Exception):
        return JSONResponse(
            status_code=500,
            content={"detail": "An unexpected server error occurred."},
        )

    @application.get("/", include_in_schema=False)
    async def root_status():
        return {
            "message": "SmartHire ATS API is running",
            "version": "2.0.0",
            "docs": "/docs",
            "health": "/api/health",
        }

    @application.get("/favicon.ico", include_in_schema=False)
    async def favicon():
        return Response(status_code=204)

    return application


app = create_app()

if __name__ == "__main__":
    import os
    import uvicorn

    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
