import os
import subprocess
import tempfile
import threading
import time
from app.config import (
    WHISPER_BEAM_SIZE,
    WHISPER_CPU_THREADS,
    WHISPER_MODEL,
    WHISPER_VAD_FILTER,
)
from app.utils.logger import get_logger

logger = get_logger(__name__)
_model = None
_model_load_lock = threading.Lock()
_transcribe_lock = threading.Lock()


def _get_model():
    global _model
    if _model is None:
        with _model_load_lock:
            if _model is None:
                from faster_whisper import WhisperModel

                kwargs = {"device": "cpu", "compute_type": "int8"}
                if WHISPER_CPU_THREADS > 0:
                    kwargs["cpu_threads"] = WHISPER_CPU_THREADS
                _model = WhisperModel(WHISPER_MODEL, **kwargs)
    return _model


def _extract_wav_16k(input_path: str) -> str | None:
    """Extract a lightweight 16kHz mono PCM WAV via ffmpeg for fast Whisper decoding."""
    fd, wav_path = tempfile.mkstemp(suffix=".wav", prefix="ytc_asr_")
    os.close(fd)
    try:
        cmd = [
            "ffmpeg",
            "-y",
            "-i",
            input_path,
            "-vn",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-f",
            "wav",
            wav_path,
        ]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, timeout=120)
        if res.returncode == 0 and os.path.exists(wav_path) and os.path.getsize(wav_path) > 0:
            return wav_path
    except Exception as exc:
        logger.warning(f"Fast 16kHz WAV extraction failed, using direct input: {exc}")

    try:
        if os.path.exists(wav_path):
            os.remove(wav_path)
    except OSError:
        pass
    return None


def _fmt_mmss(seconds: float) -> str:
    total = max(0, int(seconds))
    mins, secs = divmod(total, 60)
    return f"{mins}:{secs:02d}"


def transcribe_audio(audio_path: str, progress_cb=None) -> dict:
    logger.info(
        f"Starting transcription for {audio_path} "
        f"(model={WHISPER_MODEL}, beam={WHISPER_BEAM_SIZE}, vad={WHISPER_VAD_FILTER})"
    )
    start_time = time.time()

    if progress_cb:
        progress_cb(0.02, "Preparing audio for AI transcription...")

    model = _get_model()
    wav_path = _extract_wav_16k(audio_path)
    target_path = wav_path or audio_path

    if progress_cb:
        progress_cb(0.08, "Transcribing speech with AI...")

    last_emit = {"ts": 0.0, "pct": -1}

    try:
        with _transcribe_lock:
            segments, info = model.transcribe(
                target_path,
                word_timestamps=True,
                beam_size=WHISPER_BEAM_SIZE,
                best_of=1,
                vad_filter=WHISPER_VAD_FILTER,
                vad_parameters={"min_silence_duration_ms": 500},
                condition_on_previous_text=False,
            )
            transcript_segments = []
            all_words = []
            total_dur = float(getattr(info, "duration", 0) or 0)

            for segment in segments:
                seg_data = {
                    "start": segment.start,
                    "end": segment.end,
                    "text": segment.text.strip(),
                    "words": [],
                }
                if segment.words:
                    for w in segment.words:
                        word_info = {
                            "word": w.word.strip(),
                            "start": w.start,
                            "end": w.end,
                        }
                        seg_data["words"].append(word_info)
                        all_words.append(word_info)
                transcript_segments.append(seg_data)

                if progress_cb and total_dur > 0:
                    frac = min(1.0, max(0.0, segment.end / total_dur))
                    pct = int(frac * 100)
                    now = time.time()
                    if pct >= last_emit["pct"] + 5 or (now - last_emit["ts"]) >= 1.0:
                        last_emit["ts"] = now
                        last_emit["pct"] = pct
                        progress_cb(
                            frac,
                            f"Transcribing speech: {_fmt_mmss(segment.end)} / {_fmt_mmss(total_dur)} ({pct}%)",
                        )
    finally:
        if wav_path and os.path.exists(wav_path):
            try:
                os.remove(wav_path)
            except OSError:
                pass

    elapsed = time.time() - start_time
    logger.info(
        f"Transcription completed in {elapsed:.2f}s. Language: {info.language}, "
        f"total segments: {len(transcript_segments)}, total words: {len(all_words)}"
    )

    return {
        "language": info.language,
        "duration": info.duration,
        "segments": transcript_segments,
        "words": all_words,
    }
