import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from app.config import CLIPS_DIR, MAX_CLIP_DURATION, MAX_CONCURRENT_JOBS, MIN_CLIP_DURATION
from app.db.sqlite import db_session
from app.services.downloader import download_video
from app.services.transcriber import transcribe_audio
from app.services.audio_energy import analyze_audio_energy
from app.services.scenes import detect_scenes
from app.services.highlights import find_highlights
from app.services.cutter import cut_video
from app.services.reframe import reframe_video
from app.services.subtitles import generate_ass_subtitles
from app.services.exporter import burn_subtitles
from app.utils.logger import get_logger, job_id_var

logger = get_logger(__name__)
_executor = ThreadPoolExecutor(max_workers=MAX_CONCURRENT_JOBS, thread_name_prefix="ytc-worker")


def enqueue_job(job_id: str):
    """Submit a clipping job to the bounded background worker pool."""
    return _executor.submit(run_pipeline, job_id)


def mark_stale_jobs_failed():
    """Mark any unfinished jobs from a previous server run as failed on startup."""
    with db_session() as conn:
        conn.execute(
            """
            UPDATE jobs
            SET status='failed',
                failed_stage=COALESCE(failed_stage, status),
                error='Server restarted while job was in progress. Please submit the URL again.'
            WHERE status NOT IN ('completed', 'failed')
            """
        )


def _cleanup_temp_files(*paths: str):
    for p in paths:
        try:
            if p and os.path.exists(p):
                os.remove(p)
        except OSError:
            pass


def run_pipeline(job_id: str):
    token = None
    try:
        token = job_id_var.set(job_id)
    except Exception:
        pass

    def update_status(status: str, progress: int, failed_stage: str = None, error: str = None):
        with db_session() as c:
            c.execute(
                "UPDATE jobs SET status=?, progress=?, failed_stage=?, error=? WHERE id=?",
                (status, progress, failed_stage, error, job_id),
            )

    try:
        with db_session() as conn:
            row = conn.execute("SELECT url FROM jobs WHERE id=?", (job_id,)).fetchone()
            if not row:
                return
            url = row["url"]

        stages = [
            ("download", 10),
            ("transcribe", 30),
            ("audio_energy", 40),
            ("scenes", 50),
            ("highlights", 60),
        ]

        download_res = None
        transcript = None
        audio_energy = None
        scenes = None
        highlights = None

        for stage_name, target_progress in stages:
            stage_start = time.time()
            logger.info(f"Starting stage: {stage_name}")
            update_status(stage_name, target_progress)

            try:
                if stage_name == "download":
                    download_res = download_video(url, job_id)
                elif stage_name == "transcribe":
                    transcript = transcribe_audio(download_res["video_path"])
                elif stage_name == "audio_energy":
                    audio_energy = analyze_audio_energy(download_res["video_path"])
                elif stage_name == "scenes":
                    scenes = detect_scenes(download_res["video_path"])
                elif stage_name == "highlights":
                    highlights = find_highlights(
                        transcript,
                        download_res["heatmap"],
                        audio_energy,
                        scenes,
                        max_duration=MAX_CLIP_DURATION,
                        min_duration=MIN_CLIP_DURATION,
                    )

                logger.info(f"Finished stage: {stage_name} in {time.time() - stage_start:.2f}s")

            except Exception as stage_err:
                logger.exception(f"Exception in stage {stage_name}: {stage_err}")
                update_status("failed", target_progress, failed_stage=stage_name, error=str(stage_err))
                return

        job_clips_dir = CLIPS_DIR / job_id
        job_clips_dir.mkdir(parents=True, exist_ok=True)
        processed_clips_data = []
        total_clips = max(1, len(highlights))
        words = transcript.get("words", [])

        for idx, h in enumerate(highlights):
            clip_id = f"{job_id}_clip_{idx + 1}"
            start = h["start"]
            end = h["end"]
            title = h["title"]
            score = h["score"]

            cut_path = str(job_clips_dir / f"cut_{idx + 1}.mp4")
            reframe_path = str(job_clips_dir / f"reframe_{idx + 1}.mp4")
            final_path = str(job_clips_dir / f"clip_{idx + 1}.mp4")
            ass_path = str(job_clips_dir / f"subs_{idx + 1}.ass")

            base_pct = 65 + int((idx / total_clips) * 30)
            span = max(4, int(30 / total_clips))

            current_stage = "cut"
            try:
                update_status("cut", min(95, base_pct))
                logger.info(f"Processing clip {idx + 1}/{total_clips} cut stage ({start}s to {end}s)")
                cut_video(download_res["video_path"], start, end, cut_path)

                current_stage = "reframe"
                update_status("reframe", min(95, base_pct + span // 3))
                reframe_video(cut_path, reframe_path)

                current_stage = "subtitles"
                update_status("subtitles", min(95, base_pct + (2 * span) // 3))
                clip_words = [w for w in words if start <= w["start"] <= end or start <= w["end"] <= end]
                generate_ass_subtitles(clip_words, start, ass_path)

                current_stage = "export"
                update_status("export", min(95, base_pct + span))
                burn_subtitles(reframe_path, ass_path, final_path)

                processed_clips_data.append({
                    "id": clip_id,
                    "job_id": job_id,
                    "title": title,
                    "start_time": start,
                    "end_time": end,
                    "file_path": final_path,
                    "score": score,
                    "subtitles_json": json.dumps(clip_words),
                    "caption_style": "default",
                })
            except Exception as clip_err:
                logger.exception(f"Exception in stage {current_stage} for clip {idx + 1}: {clip_err}")
                update_status("failed", min(95, base_pct), failed_stage=current_stage, error=str(clip_err))
                return
            finally:
                _cleanup_temp_files(cut_path, reframe_path, ass_path)

        with db_session() as c_conn:
            for pclip in processed_clips_data:
                c_conn.execute(
                    """
                    INSERT OR REPLACE INTO clips
                    (id, job_id, title, start_time, end_time, file_path, score, subtitles_json, caption_style)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        pclip["id"],
                        pclip["job_id"],
                        pclip["title"],
                        pclip["start_time"],
                        pclip["end_time"],
                        pclip["file_path"],
                        pclip["score"],
                        pclip["subtitles_json"],
                        pclip["caption_style"],
                    ),
                )

        update_status("completed", 100)
        logger.info("Pipeline completed successfully for all clips.")

    except Exception as e:
        logger.exception(f"Critical pipeline failure: {e}")
        update_status("failed", 100, failed_stage="pipeline", error=str(e))
    finally:
        if token is not None:
            try:
                job_id_var.reset(token)
            except Exception:
                pass
