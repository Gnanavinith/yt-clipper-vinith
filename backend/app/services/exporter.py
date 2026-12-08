import time
from pathlib import Path
from app.config import OUTPUT_HEIGHT, OUTPUT_WIDTH
from app.utils.ffmpeg import run_ffmpeg_cmd
from app.utils.logger import get_logger

logger = get_logger(__name__)


def _ffmpeg_escape_path(p: Path) -> str:
    """Convert path to forward slashes and escape drive colon for FFmpeg filter syntax."""
    s = str(p).replace("\\", "/")
    if ":" in s:
        drive, rest = s.split(":", 1)
        return f"{drive}\\:/{rest}"
    return s


def _build_ass_filter(ass_path: str, fonts_dir: str = "assets/fonts") -> str:
    ass_path_obj = Path(ass_path).resolve()
    backend_dir = Path(__file__).resolve().parent.parent.parent
    resolved_fonts_dir = (backend_dir / fonts_dir).resolve()
    ass_str = _ffmpeg_escape_path(ass_path_obj)
    if resolved_fonts_dir.is_dir():
        fonts_str = _ffmpeg_escape_path(resolved_fonts_dir)
        return f"ass='{ass_str}':fontsdir='{fonts_str}'"
    return f"ass=filename='{ass_str}'"


def render_clip_one_pass(
    video_path: str,
    ass_path: str,
    output_path: str,
    width: int = OUTPUT_WIDTH,
    height: int = OUTPUT_HEIGHT,
    start_time: float | None = None,
    end_time: float | None = None,
    fonts_dir: str = "assets/fonts",
) -> str:
    """Crop 9:16, scale with Lanczos, and burn ASS subtitles in a single FFmpeg pass."""
    logger.debug(
        f"One-pass render. Video: {video_path}, ASS: {ass_path}, "
        f"size: {width}x{height}, output: {output_path}"
    )
    t_start = time.time()

    # Crop to 9:16 first (center crop) before scaling so Lanczos scales fewer pixels cleanly
    crop_filter = (
        r"crop=min(iw\,ih*9/16):min(ih\,iw*16/9):"
        r"(iw-min(iw\,ih*9/16))/2:(ih-min(ih\,iw*16/9))/2"
    )
    scale_filter = f"scale={width}:{height}:flags=lanczos"
    ass_filter = _build_ass_filter(ass_path, fonts_dir=fonts_dir)
    vf_chain = f"{crop_filter},{scale_filter},{ass_filter}"

    cmd = ["ffmpeg", "-y"]
    if start_time is not None and end_time is not None and end_time > start_time:
        cmd += ["-ss", str(start_time), "-t", str(end_time - start_time)]

    cmd += [
        "-i",
        video_path,
        "-vf",
        vf_chain,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-movflags",
        "+faststart",
        output_path,
    ]

    try:
        run_ffmpeg_cmd(cmd)
    except Exception as e:
        logger.warning(f"One-pass render with fontsdir failed, retrying basic ass filter: {e}")
        ass_str = _ffmpeg_escape_path(Path(ass_path).resolve())
        vf_fallback = f"{crop_filter},{scale_filter},ass=filename='{ass_str}'"
        cmd_fallback = list(cmd)
        vf_idx = cmd_fallback.index("-vf")
        cmd_fallback[vf_idx + 1] = vf_fallback
        run_ffmpeg_cmd(cmd_fallback)

    elapsed = time.time() - t_start
    logger.info(f"One-pass render completed in {elapsed:.2f}s -> {output_path}")
    return output_path


def burn_subtitles(video_path: str, ass_path: str, output_path: str, fonts_dir: str = "assets/fonts") -> str:
    """Backward-compatible helper delegating to one-pass render."""
    return render_clip_one_pass(
        video_path=video_path,
        ass_path=ass_path,
        output_path=output_path,
        fonts_dir=fonts_dir,
    )
