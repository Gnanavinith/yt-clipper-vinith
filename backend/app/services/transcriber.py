import threading
import time
from app.config import WHISPER_MODEL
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
                _model = WhisperModel(WHISPER_MODEL, device="cpu", compute_type="int8")
    return _model


def transcribe_audio(audio_path: str) -> dict:
    logger.debug(f"Starting transcription for audio path: {audio_path}, model: {WHISPER_MODEL}")
    start_time = time.time()

    model = _get_model()

    with _transcribe_lock:
        segments, info = model.transcribe(audio_path, word_timestamps=True, beam_size=5)
        transcript_segments = []
        all_words = []

        for segment in segments:
            seg_data = {
                "start": segment.start,
                "end": segment.end,
                "text": segment.text.strip(),
                "words": []
            }
            if segment.words:
                for w in segment.words:
                    word_info = {
                        "word": w.word.strip(),
                        "start": w.start,
                        "end": w.end
                    }
                    seg_data["words"].append(word_info)
                    all_words.append(word_info)
            transcript_segments.append(seg_data)

    elapsed = time.time() - start_time
    logger.debug(
        f"Transcription completed in {elapsed:.2f}s. Language: {info.language}, "
        f"total segments: {len(transcript_segments)}, total words: {len(all_words)}"
    )

    return {
        "language": info.language,
        "duration": info.duration,
        "segments": transcript_segments,
        "words": all_words
    }
