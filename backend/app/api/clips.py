import json
import os
import shutil
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from app.config import (
    DOWNLOADS_DIR,
    OUTPUT_HEIGHT,
    OUTPUT_WIDTH,
    STORAGE_DIR,
    TRANSCRIPTS_DIR,
)
from app.db.sqlite import db_session
from app.schemas import ClipUpdate
from app.services.downloader import download_video_sections
from app.services.exporter import render_clip_one_pass
from app.services.subtitles import PRESETS, generate_ass_subtitles

router = APIRouter()


def _build_video_url(file_path: str) -> str:
    if not file_path:
        return ""
    fp = Path(file_path)
    try:
        rel = fp.resolve().relative_to(STORAGE_DIR.resolve())
        base = "/storage/" + rel.as_posix()
        if fp.exists():
            return f"{base}?v={int(fp.stat().st_mtime)}"
        return base
    except Exception:
        return ""


def _resolve_section_path(job_id: str, clip_id: str) -> Path | None:
    """Locate existing downloaded section video for a clip if still present on disk."""
    job_dl_dir = DOWNLOADS_DIR / job_id
    if "_clip_" in clip_id:
        idx_part = clip_id.rsplit("_clip_", 1)[-1]
        for ext in ("mp4", "mkv", "webm", "mov"):
            candidate = job_dl_dir / f"section_{idx_part}.{ext}"
            if candidate.exists():
                return candidate
    source_videos = [p for p in job_dl_dir.glob("source.*") if p.suffix != ".part"]
    return source_videos[0] if source_videos else None


@router.get("/clips/{clip_id}")
def get_clip(clip_id: str):
    with db_session() as conn:
        cr = conn.execute("SELECT * FROM clips WHERE id=?", (clip_id,)).fetchone()

    if not cr:
        raise HTTPException(status_code=404, detail="Clip not found")

    return {
        "id": cr["id"],
        "job_id": cr["job_id"],
        "title": cr["title"],
        "start_time": cr["start_time"],
        "end_time": cr["end_time"],
        "file_path": cr["file_path"],
        "video_url": _build_video_url(cr["file_path"]),
        "score": cr["score"],
        "caption_style": cr["caption_style"],
        "subtitles": json.loads(cr["subtitles_json"]) if cr["subtitles_json"] else [],
    }


@router.get("/clips/{clip_id}/download")
def download_clip(clip_id: str):
    with db_session() as conn:
        cr = conn.execute("SELECT file_path FROM clips WHERE id=?", (clip_id,)).fetchone()

    if not cr or not cr["file_path"] or not os.path.exists(cr["file_path"]):
        raise HTTPException(status_code=404, detail="Clip file not found")

    return FileResponse(
        cr["file_path"],
        media_type="video/mp4",
        filename=f"{clip_id}.mp4",
        content_disposition_type="attachment",
    )


@router.patch("/clips/{clip_id}")
def update_clip(clip_id: str, payload: ClipUpdate):
    with db_session() as conn:
        cr = conn.execute("SELECT * FROM clips WHERE id=?", (clip_id,)).fetchone()
        if not cr:
            raise HTTPException(status_code=404, detail="Clip not found")

        job_id = cr["job_id"]
        job_row = conn.execute("SELECT url FROM jobs WHERE id=?", (job_id,)).fetchone()
        job_url = job_row["url"] if job_row else None

        title = payload.title if payload.title is not None else cr["title"]
        caption_style = payload.caption_style if payload.caption_style is not None else cr["caption_style"]
        start_time = float(payload.start_time) if payload.start_time is not None else float(cr["start_time"])
        end_time = float(payload.end_time) if payload.end_time is not None else float(cr["end_time"])
        subtitles_json = cr["subtitles_json"]

        if caption_style not in PRESETS:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported caption_style. Choose from: {', '.join(PRESETS.keys())}",
            )
        if end_time <= start_time:
            raise HTTPException(status_code=400, detail="end_time must be greater than start_time")
        if (end_time - start_time) > 180:
            raise HTTPException(status_code=400, detail="Clip duration cannot exceed 180 seconds")

        trim_changed = (
            (payload.start_time is not None and float(payload.start_time) != float(cr["start_time"]))
            or (payload.end_time is not None and float(payload.end_time) != float(cr["end_time"]))
        )
        re_render = trim_changed
        if payload.caption_style is not None and payload.caption_style != cr["caption_style"]:
            re_render = True
        if payload.subtitles is not None:
            subtitles_json = json.dumps([s.model_dump() for s in payload.subtitles])
            re_render = True
        elif trim_changed:
            # Re-slice word timestamps from full transcript when available (timestamps are relative to full video)
            transcript_path = TRANSCRIPTS_DIR / f"{job_id}.json"
            if transcript_path.exists():
                full_words = json.loads(transcript_path.read_text(encoding="utf-8")).get("words", [])
            else:
                full_words = json.loads(subtitles_json) if subtitles_json else []
            sliced_words = [w for w in full_words if w["end"] > start_time and w["start"] < end_time]
            subtitles_json = json.dumps(sliced_words)

        conn.execute(
            """
            UPDATE clips SET title=?, caption_style=?, start_time=?, end_time=?, subtitles_json=? WHERE id=?
            """,
            (title, caption_style, start_time, end_time, subtitles_json, clip_id),
        )

    if re_render:
        job_dir = Path(cr["file_path"]).parent
        job_dir.mkdir(parents=True, exist_ok=True)
        ass_path = str(job_dir / f"subs_{clip_id}.ass")
        final_path = cr["file_path"]

        existing_section = _resolve_section_path(job_id, clip_id)
        using_full_source = existing_section is not None and existing_section.name.startswith("source.")

        section_path_to_render = None
        temp_edit_section = None

        try:
            if trim_changed or existing_section is None:
                if not job_url:
                    raise HTTPException(status_code=404, detail="Job URL not found for downloading new clip section")
                downloaded = download_video_sections(
                    job_url,
                    job_id,
                    [(start_time, end_time)],
                    prefix=f"edit_{clip_id}",
                )
                temp_edit_section = Path(downloaded[0])

                # Persist updated section so subsequent style-only edits don't re-download
                if "_clip_" in clip_id:
                    idx_part = clip_id.rsplit("_clip_", 1)[-1]
                    target_section = DOWNLOADS_DIR / job_id / f"section_{idx_part}{temp_edit_section.suffix}"
                    shutil.move(str(temp_edit_section), str(target_section))
                    temp_edit_section = None
                    section_path_to_render = str(target_section)
                else:
                    section_path_to_render = str(temp_edit_section)
                using_full_source = False
            else:
                section_path_to_render = str(existing_section)

            words = json.loads(subtitles_json) if subtitles_json else []
            clipped_words = [w for w in words if w["end"] > start_time and w["start"] < end_time]
            generate_ass_subtitles(
                clipped_words,
                start_time,
                ass_path,
                caption_style,
                width=OUTPUT_WIDTH,
                height=OUTPUT_HEIGHT,
            )

            render_clip_one_pass(
                video_path=section_path_to_render,
                ass_path=ass_path,
                output_path=final_path,
                width=OUTPUT_WIDTH,
                height=OUTPUT_HEIGHT,
                start_time=start_time if using_full_source else None,
                end_time=end_time if using_full_source else None,
            )
        finally:
            if os.path.exists(ass_path):
                try:
                    os.remove(ass_path)
                except OSError:
                    pass
            if temp_edit_section and temp_edit_section.exists():
                try:
                    temp_edit_section.unlink()
                except OSError:
                    pass

    return get_clip(clip_id)
