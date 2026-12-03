import os
import time
import shutil
import yt_dlp
from app.config import DOWNLOADS_DIR, MAX_VIDEO_DURATION
from app.utils.logger import get_logger

logger = get_logger(__name__)


class VideoValidationError(ValueError):
    """Raised when a video violates length or type constraints (e.g. > 20 mins or live)."""


class YTDLPLogger:
    def debug(self, msg):
        if msg.startswith('[debug]'):
            logger.debug(msg)
        else:
            logger.info(msg)

    def info(self, msg):
        logger.info(msg)

    def warning(self, msg):
        logger.warning(msg)

    def error(self, msg):
        logger.error(msg)


def check_ffmpeg():
    ffmpeg_path = shutil.which("ffmpeg")
    if ffmpeg_path:
        logger.info(f"FFmpeg located at startup: {ffmpeg_path}")
    else:
        logger.warning("WARNING: ffmpeg not found in PATH! Video cutting and encoding will fail.")


check_ffmpeg()


def _format_duration(seconds: float) -> str:
    total = int(round(seconds))
    mins, secs = divmod(total, 60)
    hrs, mins = divmod(mins, 60)
    if hrs > 0:
        return f"{hrs}h {mins}m {secs}s"
    return f"{mins}m {secs}s"


def validate_video_info(info: dict, max_duration: int = MAX_VIDEO_DURATION):
    """Validate extracted yt-dlp metadata against live stream, playlist, and duration limits."""
    if not info:
        raise RuntimeError("yt-dlp returned no video metadata.")

    if info.get("_type") == "playlist":
        raise VideoValidationError(
            "Playlists are not supported. Please paste a single YouTube video link under 20 minutes."
        )

    if info.get("is_live") or info.get("live_status") == "is_live":
        raise VideoValidationError(
            "Live streams are not supported. Only videos under 20 minutes are allowed."
        )

    duration = info.get("duration")
    if duration is not None and duration > max_duration:
        max_mins = max_duration // 60
        raise VideoValidationError(
            f"Video is {_format_duration(duration)} long. Only videos under {max_mins} minutes are allowed."
        )


def check_video_duration(url: str, max_duration: int = MAX_VIDEO_DURATION) -> dict:
    """Fetch metadata without downloading and enforce the maximum video duration."""
    ydl_opts = {
        'quiet': True,
        'skip_download': True,
        'noplaylist': True,
        'extract_flat': False,
        'logger': YTDLPLogger(),
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
    validate_video_info(info, max_duration=max_duration)
    return info


def download_video(url: str, job_id: str) -> dict:
    job_dir = DOWNLOADS_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    # Pre-check duration before downloading large files
    check_video_duration(url, max_duration=MAX_VIDEO_DURATION)

    ydl_opts = {
        'format': 'bv*+ba/b',
        'outtmpl': str(job_dir / 'source.%(ext)s'),
        'noplaylist': True,
        'writesubtitles': False,
        'writeautomaticsub': False,
        'subtitleslangs': [],
        'ignoreerrors': 'only_download',
        'quiet': True,
        'logger': YTDLPLogger(),
    }

    logger.info(f"Downloading video from URL: {url} with opts: format=best, writesubtitles=False")

    retries = 3
    backoff = 2
    info = None

    for attempt in range(1, retries + 1):
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)
            break
        except VideoValidationError:
            raise
        except Exception as e:
            err_str = str(e)
            logger.warning(f"Download attempt {attempt} failed: {err_str}")
            if any(code in err_str for code in ["429", "500", "502", "503", "504"]) and attempt < retries:
                sleep_time = backoff ** attempt
                logger.info(f"Transient HTTP error detected. Retrying in {sleep_time} seconds...")
                time.sleep(sleep_time)
            else:
                if attempt == retries:
                    raise

    if info is None:
        raise RuntimeError("yt-dlp returned no info. Check the log for the real error (429, private video, etc.)")

    validate_video_info(info, max_duration=MAX_VIDEO_DURATION)

    video_files = list(job_dir.glob('source.*'))
    video_path = None
    for vf in video_files:
        if vf.suffix in ['.mp4', '.mkv', '.webm', '.mov']:
            video_path = str(vf)
            break

    if not video_path and video_files:
        video_path = str(video_files[0])

    if not video_path or not os.path.exists(video_path):
        raise Exception("Video download failed or file not found.")

    file_size = os.path.getsize(video_path)
    duration = info.get('duration', 0)
    title = info.get('title', 'Untitled')
    heatmap = info.get('heatmap', None)

    logger.info(f"Download completed successfully. Output path: {video_path}, size: {file_size} bytes, duration: {duration}s")
    return {
        "video_path": video_path,
        "heatmap": heatmap,
        "duration": duration,
        "title": title,
        "job_dir": str(job_dir)
    }
