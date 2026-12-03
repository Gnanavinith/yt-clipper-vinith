import json
import os
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from app.config import DOWNLOADS_DIR, STORAGE_DIR
from app.db.sqlite import db_session
from app.schemas import ClipUpdate
from app.services.cutter import cut_video
from app.services.exporter import burn_subtitles
from app.services.reframe import reframe_video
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

    return FileResponse(cr["file_path"], media_type="video/mp4", filename=f"{clip_id}.mp4")


@router.patch("/clips/{clip_id}")
def update_clip(clip_id: str, payload: ClipUpdate):
    with db_session() as conn:
        cr = conn.execute("SELECT * FROM clips WHERE id=?", (clip_id,)).fetchone()
        if not cr:
            raise HTTPException(status_code=404, detail="Clip not found")

        title = payload.title if payload.title is not None else cr["title"]
        caption_style = payload.caption_style if payload.caption_style is not None else cr["caption_style"]
        start_time = payload.start_time if payload.start_time is not None else cr["start_time"]
        end_time = payload.end_time if payload.end_time is not None else cr["end_time"]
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

        re_render = False
        if payload.start_time is not None and payload.start_time != cr["start_time"]:
            re_render = True
        if payload.end_time is not None and payload.end_time != cr["end_time"]:
            re_render = True
        if payload.caption_style is not None and payload.caption_style != cr["caption_style"]:
            re_render = True
        if payload.subtitles is not None:
            subtitles_json = json.dumps([s.model_dump() for s in payload.subtitles])
            re_render = True

        conn.execute(
            """
            UPDATE clips SET title=?, caption_style=?, start_time=?, end_time=?, subtitles_json=? WHERE id=?
            """,
            (title, caption_style, start_time, end_time, subtitles_json, clip_id),
        )

    if re_render:
        job_id = cr["job_id"]
        job_dir = Path(cr["file_path"]).parent
        source_dir = DOWNLOADS_DIR / job_id
        source_videos = list(source_dir.glob("source.*"))
        if not source_videos:
            raise HTTPException(status_code=404, detail="Original source video not found for re-rendering")

        source_path = str(source_videos[0])
        cut_path = str(job_dir / f"cut_{clip_id}.mp4")
        reframe_path = str(job_dir / f"reframe_{clip_id}.mp4")
        ass_path = str(job_dir / f"subs_{clip_id}.ass")
        final_path = cr["file_path"]

        try:
            cut_video(source_path, start_time, end_time, cut_path)
            reframe_video(cut_path, reframe_path)

            words = json.loads(subtitles_json) if subtitles_json else []
            generate_ass_subtitles(words, start_time, ass_path, caption_style)
            burn_subtitles(reframe_path, ass_path, final_path)
        finally:
            for temp_path in (cut_path, reframe_path, ass_path):
                try:
                    if os.path.exists(temp_path):
                        os.remove(temp_path)
                except OSError:
                    pass

    return get_clip(clip_id)
