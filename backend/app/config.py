import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

STORAGE_DIR = Path(os.getenv("STORAGE_DIR", BASE_DIR / "storage"))
DOWNLOADS_DIR = STORAGE_DIR / "downloads"
TRANSCRIPTS_DIR = STORAGE_DIR / "transcripts"
CLIPS_DIR = STORAGE_DIR / "clips"

for d in [STORAGE_DIR, DOWNLOADS_DIR, TRANSCRIPTS_DIR, CLIPS_DIR]:
    d.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{STORAGE_DIR / 'yt_clipper.db'}")
WHISPER_MODEL = os.getenv("WHISPER_MODEL", "base")
WHISPER_BEAM_SIZE = max(1, int(os.getenv("WHISPER_BEAM_SIZE", "1")))
WHISPER_VAD_FILTER = os.getenv("WHISPER_VAD_FILTER", "true").strip().lower() in ("1", "true", "yes", "on")
WHISPER_CPU_THREADS = max(0, int(os.getenv("WHISPER_CPU_THREADS", "0")))
MAX_CLIP_DURATION = int(os.getenv("MAX_CLIP_DURATION", "60"))
MIN_CLIP_DURATION = int(os.getenv("MIN_CLIP_DURATION", "15"))
MAX_VIDEO_DURATION = int(os.getenv("MAX_VIDEO_DURATION", "1200"))
MAX_VIDEO_HEIGHT = max(144, int(os.getenv("MAX_VIDEO_HEIGHT", "480")))
MAX_CONCURRENT_JOBS = max(1, int(os.getenv("MAX_CONCURRENT_JOBS", "2")))
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()] or ["*"]
FFMPEG_DIR = os.getenv("FFMPEG_DIR", r"D:\tools\ffmpeg").strip()

if FFMPEG_DIR and os.path.isdir(FFMPEG_DIR):
    path_parts = os.environ.get("PATH", "").split(os.pathsep)
    if FFMPEG_DIR not in path_parts:
        os.environ["PATH"] = FFMPEG_DIR + os.pathsep + os.environ.get("PATH", "")

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "").strip()
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "").strip()

YOUTUBE_COOKIES_FILE = os.getenv("YOUTUBE_COOKIES_FILE", "").strip()
YOUTUBE_COOKIES_B64 = os.getenv("YOUTUBE_COOKIES_B64", "").strip()
YTDLP_PLAYER_CLIENTS = [
    c.strip() for c in os.getenv("YTDLP_PLAYER_CLIENTS", "").split(",") if c.strip()
]
