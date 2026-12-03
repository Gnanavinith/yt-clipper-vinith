import shutil
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import app.config  # initializes env and PATH before service imports
from app.api import clips, donations, jobs
from app.config import CORS_ORIGINS, MAX_CONCURRENT_JOBS, STORAGE_DIR
from app.db.sqlite import DB_PATH, db_session, init_db
from app.pipeline import mark_stale_jobs_failed
from app.utils.logger import get_logger
from app.utils.middleware import log_requests_middleware

logger = get_logger("app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    mark_stale_jobs_failed()
    logger.info(f"YT-Clipper API started (max_concurrent_jobs={MAX_CONCURRENT_JOBS})")
    yield


app = FastAPI(title="YT-Clipper API", version="1.1.0", lifespan=lifespan)

app.mount("/storage", StaticFiles(directory=str(STORAGE_DIR)), name="storage")

app.middleware("http")(log_requests_middleware)

allow_all_origins = CORS_ORIGINS == ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=not allow_all_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs.router, prefix="/api", tags=["Jobs"])
app.include_router(clips.router, prefix="/api", tags=["Clips"])
app.include_router(donations.router, prefix="/api", tags=["Donations"])


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled exception on {request.method} {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error": str(exc)},
    )


@app.get("/")
def read_root():
    return {"message": "Welcome to YT-Clipper API"}


@app.get("/api/health", tags=["Health"])
def health_check():
    db_ok = False
    try:
        with db_session() as conn:
            conn.execute("SELECT 1").fetchone()
        db_ok = True
    except Exception as exc:
        logger.error(f"Healthcheck DB error: {exc}")

    ffmpeg_ok = bool(shutil.which("ffmpeg"))
    ffprobe_ok = bool(shutil.which("ffprobe"))
    status = "ok" if (db_ok and ffmpeg_ok and ffprobe_ok) else "degraded"

    return {
        "status": status,
        "db": db_ok,
        "ffmpeg": ffmpeg_ok,
        "ffprobe": ffprobe_ok,
        "max_concurrent_jobs": MAX_CONCURRENT_JOBS,
    }
