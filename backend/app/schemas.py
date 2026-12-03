from pydantic import BaseModel, Field, field_validator, model_validator
from typing import Optional, List, Dict, Any
from urllib.parse import urlparse

ALLOWED_YT_HOSTS = {
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
    "www.youtu.be",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com",
}


class JobCreate(BaseModel):
    url: str

    @field_validator("url")
    @classmethod
    def validate_youtube_url(cls, value: str) -> str:
        cleaned = value.strip()
        parsed = urlparse(cleaned)
        if parsed.scheme not in {"http", "https"}:
            raise ValueError("URL must start with http:// or https://")
        host = (parsed.hostname or "").lower()
        if host not in ALLOWED_YT_HOSTS:
            raise ValueError("Please provide a valid YouTube URL (youtube.com or youtu.be)")
        return cleaned


class WordTimestamp(BaseModel):
    word: str
    start: float
    end: float


class ClipUpdate(BaseModel):
    start_time: Optional[float] = Field(default=None, ge=0.0)
    end_time: Optional[float] = Field(default=None, gt=0.0)
    title: Optional[str] = Field(default=None, max_length=150)
    caption_style: Optional[str] = Field(default=None, max_length=40)
    subtitles: Optional[List[WordTimestamp]] = None

    @model_validator(mode="after")
    def validate_time_range(self):
        if self.start_time is not None and self.end_time is not None:
            if self.end_time <= self.start_time:
                raise ValueError("end_time must be greater than start_time")
        return self

class ClipResponse(BaseModel):
    id: str
    job_id: str
    title: Optional[str]
    start_time: float
    end_time: float
    file_path: Optional[str]
    score: float
    caption_style: str
    subtitles: Optional[List[Dict[str, Any]]] = None

    class Config:
        from_attributes = True

class JobResponse(BaseModel):
    id: str
    url: str
    status: str
    progress: int
    failed_stage: Optional[str] = None
    error: Optional[str] = None
    clips: List[ClipResponse] = []

    class Config:
        from_attributes = True

class DonationOrderCreate(BaseModel):
    amount_inr: int = Field(..., ge=10, le=100000)
    supporter_name: Optional[str] = Field(default=None, max_length=80)
    message: Optional[str] = Field(default=None, max_length=240)

class DonationVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
