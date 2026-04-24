from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.logging import configure_logging, get_logger
from app.routers import api_router

settings = get_settings()
configure_logging(settings.log_level, settings.log_file_path)
logger = get_logger("app.lifecycle")


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info(
        "application_startup",
        extra={
            "environment": settings.environment,
            "api_prefix": settings.api_v1_prefix,
        },
    )
    yield
    logger.info("application_shutdown")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.project_name,
        version="0.1.0",
        description=(
            "Decision Intelligence Assistant backend with retrieval, ML baseline "
            "inference, and hosted-LLM comparison orchestration."
        ),
        lifespan=lifespan,
    )

    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    app.include_router(api_router, prefix=settings.api_v1_prefix)
    return app


app = create_app()
