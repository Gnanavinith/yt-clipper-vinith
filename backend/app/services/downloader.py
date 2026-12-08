import base64
import os
import shutil
import time
import yt_dlp
from yt_dlp.utils import download_range_func
from app.config import (
    DOWNLOADS_DIR,
    MAX_VIDEO_DURATION,
    MAX_VIDEO_HEIGHT,
    STORAGE_DIR,
    YTDLP_PLAYER_CLIENTS,
    YOUTUBE_COOKIES_B64,
    YOUTUBE_COOKIES_FILE,
)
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


def _resolve_cookiefile() -> str | None:
    """Return path to optional user-provided YouTube cookies.txt if configured."""
    if YOUTUBE_COOKIES_FILE and os.path.isfile(YOUTUBE_COOKIES_FILE):
        return YOUTUBE_COOKIES_FILE

    if YOUTUBE_COOKIES_B64:
        cookie_path = STORAGE_DIR / "youtube_cookies.txt"
        if not cookie_path.exists():
            try:
                decoded = base64.b64decode(YOUTUBE_COOKIES_B64).decode("utf-8")
                cookie_path.write_text(decoded, encoding="utf-8")
            except Exception as exc:
                logger.warning(f"Failed to decode YOUTUBE_COOKIES_B64: {exc}")
                return None
        return str(cookie_path)

    return None


def _base_ydl_opts(player_clients: list[str] | None = None) -> dict:
    opts = {
        'noplaylist': True,
        'quiet': True,
        'socket_timeout': 30,
        'retries': 3,
        'logger': YTDLPLogger(),
    }
    cookiefile = _resolve_cookiefile()
    if cookiefile:
        opts['cookiefile'] = cookiefile

    clients = player_clients if player_clients is not None else YTDLP_PLAYER_CLIENTS
    if clients:
        opts['extractor_args'] = {'youtube': {'player_client': clients}}
    return opts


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


def _extract_with_client_fallback(url: str, extra_opts: dict, download: bool) -> dict:
    """Run yt-dlp extract_info, falling back to alternate player clients if extraction fails."""
    client_attempts: list[list[str] | None] = [None]
    if not YTDLP_PLAYER_CLIENTS:
        client_attempts.append(['android_vr', 'tv_simply', 'tv', 'web'])

    last_err = None
    for idx, clients in enumerate(client_attempts):
        opts = {**_base_ydl_opts(clients), **extra_opts}
        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                return ydl.extract_info(url, download=download)
        except VideoValidationError:
            raise
        except Exception as exc:
            last_err = exc
            err_str = str(exc)
            should_fallback = (
                "Failed to extract any player response" in err_str
                or "Requested format is not available" in err_str
                or "HTTP Error 403" in err_str
                or "unable to download video data" in err_str
            )
            if should_fallback and idx + 1 < len(client_attempts):
                logger.warning(
                    f"Default YouTube extraction failed; retrying with fallback clients {client_attempts[idx + 1]}"
                )
                continue
            raise

    raise last_err


def _run_with_retries(url: str, ydl_opts: dict) -> dict:
    """Execute yt-dlp download with transient HTTP error retries."""
    retries = 3
    backoff = 2
    info = None

    for attempt in range(1, retries + 1):
        try:
            info = _extract_with_client_fallback(url, ydl_opts, download=True)
            break
        except VideoValidationError:
            raise
        except Exception as e:
            err_str = str(e)
            logger.warning(f"Download attempt {attempt} failed: {err_str}")
            is_transient = any(
                code in err_str
                for code in ["403", "429", "500", "502", "503", "504", "timed out"]
            )
            if is_transient and attempt < retries:
                sleep_time = backoff ** attempt
                logger.info(f"Transient HTTP error detected. Retrying in {sleep_time} seconds...")
                time.sleep(sleep_time)
            else:
                raise

    if info is None:
        raise RuntimeError(
            "yt-dlp could not extract the video. If deploying on Render/cloud, set YOUTUBE_COOKIES_B64 or try another video."
        )
    return info


def _make_progress_hook(progress_cb, label: str):
    last_emit = {"ts": 0.0, "pct": -1}

    def _hook(d: dict):
        if not progress_cb:
            return
        status = d.get("status")
        if status == "downloading":
            downloaded = d.get("downloaded_bytes") or 0
            total = d.get("total_bytes") or d.get("total_bytes_estimate") or 0
            now = time.time()
            if total > 0:
                frac = min(1.0, max(0.0, downloaded / total))
                pct = int(frac * 100)
                if pct >= last_emit["pct"] + 4 or (now - last_emit["ts"]) >= 1.0:
                    last_emit["ts"] = now
                    last_emit["pct"] = pct
                    dl_mb = downloaded / (1024 * 1024)
                    tot_mb = total / (1024 * 1024)
                    progress_cb(frac, f"{label}: {dl_mb:.1f} / {tot_mb:.1f} MB ({pct}%)")
            elif (now - last_emit["ts"]) >= 1.2:
                last_emit["ts"] = now
                dl_mb = downloaded / (1024 * 1024)
                progress_cb(0.5, f"{label}: {dl_mb:.1f} MB...")
        elif status == "finished":
            progress_cb(1.0, f"{label} finished")

    return _hook


def check_video_duration(url: str, max_duration: int = MAX_VIDEO_DURATION) -> dict:
    """Fetch metadata without downloading and enforce the maximum video duration."""
    info = _extract_with_client_fallback(
        url,
        {'skip_download': True, 'extract_flat': False},
        download=False,
    )
    validate_video_info(info, max_duration=max_duration)
    return info


def download_audio(url: str, job_id: str, progress_cb=None) -> dict:
    """Download only audio (no video stream) for fast transcription and highlight detection."""
    job_dir = DOWNLOADS_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    if progress_cb:
        progress_cb(0.0, "Checking & downloading audio...")

    for old_audio in job_dir.glob("audio.*"):
        try:
            old_audio.unlink()
        except OSError:
            pass

    def _duration_filter(info: dict, *, incomplete=False):
        validate_video_info(info, max_duration=MAX_VIDEO_DURATION)
        return None

    format_spec = "ba[abr<=96]/ba/b"
    download_opts = {
        'format': format_spec,
        'outtmpl': str(job_dir / 'audio.%(ext)s'),
        'writesubtitles': False,
        'writeautomaticsub': False,
        'subtitleslangs': [],
        'ignoreerrors': False,
        'match_filter': _duration_filter,
        'progress_hooks': [_make_progress_hook(progress_cb, "Downloading audio")],
    }

    logger.info(f"Downloading audio-only from URL: {url} with opts: format={format_spec}")
    info = _run_with_retries(url, download_opts)
    validate_video_info(info, max_duration=MAX_VIDEO_DURATION)

    audio_files = [p for p in job_dir.glob('audio.*') if p.suffix != '.part']
    if not audio_files:
        raise RuntimeError("Audio download failed or file not found.")

    audio_path = str(audio_files[0])
    file_size = os.path.getsize(audio_path)
    duration = info.get('duration', 0)
    title = info.get('title', 'Untitled')
    heatmap = info.get('heatmap', None)

    logger.info(
        f"Audio download completed. Path: {audio_path}, size: {file_size} bytes "
        f"({file_size / (1024 * 1024):.2f} MB), duration: {duration}s"
    )
    return {
        "audio_path": audio_path,
        "video_path": audio_path,
        "heatmap": heatmap,
        "duration": duration,
        "title": title,
        "job_dir": str(job_dir),
        "bytes": file_size,
    }


def download_video_sections(
    url: str,
    job_id: str,
    ranges: list[tuple[float, float]],
    progress_cb=None,
    prefix: str = "section",
) -> list[str]:
    """Download only the selected highlight time ranges at up to 1080p with keyframe cuts."""
    if not ranges:
        return []

    job_dir = DOWNLOADS_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    for old_sec in job_dir.glob(f"{prefix}_*"):
        try:
            old_sec.unlink()
        except OSError:
            pass

    base_range_fn = download_range_func(None, ranges)

    def _indexed_ranges(info_dict, ydl):
        for idx, ch in enumerate(base_range_fn(info_dict, ydl), start=1):
            ch["index"] = idx
            yield ch

    format_spec = (
        f"bv*[height<={MAX_VIDEO_HEIGHT}][vcodec^=avc1]+ba/"
        f"bv*[height<={MAX_VIDEO_HEIGHT}]+ba/"
        f"b[height<={MAX_VIDEO_HEIGHT}]/b"
    )
    download_opts = {
        'format': format_spec,
        'outtmpl': str(job_dir / f'{prefix}_%(section_number)s.%(ext)s'),
        'download_ranges': _indexed_ranges,
        'force_keyframes_at_cuts': True,
        'merge_output_format': 'mp4',
        'writesubtitles': False,
        'writeautomaticsub': False,
        'subtitleslangs': [],
        'ignoreerrors': False,
        'progress_hooks': [_make_progress_hook(progress_cb, f"Downloading {len(ranges)} HD clip section(s)")],
    }

    logger.info(
        f"Downloading {len(ranges)} section(s) from {url} up to {MAX_VIDEO_HEIGHT}p: {ranges}"
    )
    info = _run_with_retries(url, download_opts)

    section_paths: list[str] = []
    req_downloads = info.get("requested_downloads") or []
    for idx in range(len(ranges)):
        fp = None
        if idx < len(req_downloads):
            candidate = req_downloads[idx].get("filepath")
            if candidate and os.path.exists(candidate):
                fp = candidate

        if not fp:
            matches = [p for p in sorted(job_dir.glob(f"{prefix}_{idx + 1}.*")) if p.suffix != '.part']
            if matches:
                fp = str(matches[0])

        if not fp or not os.path.exists(fp):
            raise RuntimeError(f"Section download failed for range {idx + 1}: {ranges[idx]}")
        section_paths.append(fp)

    total_bytes = sum(os.path.getsize(p) for p in section_paths)
    logger.info(
        f"Section download completed: {len(section_paths)} file(s), "
        f"{total_bytes / (1024 * 1024):.2f} MB total"
    )
    return section_paths


def download_video(url: str, job_id: str, progress_cb=None) -> dict:
    """Legacy full-video download helper retained for compatibility."""
    job_dir = DOWNLOADS_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    if progress_cb:
        progress_cb(0.0, "Checking video info...")

    check_video_duration(url, max_duration=MAX_VIDEO_DURATION)

    format_spec = (
        f"bv*[height<={MAX_VIDEO_HEIGHT}][vcodec^=avc1]+ba[abr<=96]/"
        f"bv*[height<={MAX_VIDEO_HEIGHT}]+ba/"
        f"b[height<={MAX_VIDEO_HEIGHT}]/b"
    )
    download_opts = {
        'format': format_spec,
        'outtmpl': str(job_dir / 'source.%(ext)s'),
        'writesubtitles': False,
        'writeautomaticsub': False,
        'subtitleslangs': [],
        'ignoreerrors': 'only_download',
        'progress_hooks': [_make_progress_hook(progress_cb, "Downloading video")],
    }

    info = _run_with_retries(url, download_opts)
    validate_video_info(info, max_duration=MAX_VIDEO_DURATION)

    video_files = [p for p in job_dir.glob('source.*') if p.suffix != '.part']
    video_path = None
    for vf in video_files:
        if vf.suffix in ['.mp4', '.mkv', '.webm', '.mov']:
            video_path = str(vf)
            break

    if not video_path and video_files:
        video_path = str(video_files[0])

    if not video_path or not os.path.exists(video_path):
        raise Exception("Video download failed or file not found.")

    return {
        "video_path": video_path,
        "heatmap": info.get('heatmap', None),
        "duration": info.get('duration', 0),
        "title": info.get('title', 'Untitled'),
        "job_dir": str(job_dir),
    }
