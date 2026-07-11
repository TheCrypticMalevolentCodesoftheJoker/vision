from pydantic import BaseModel, field_validator

from inference.frame_utils import MAX_FRAME_BYTES


class DetectRequest(BaseModel):
    frame: str          # base64-encoded JPEG
    confidence: float = 0.5
    use_tracking: bool = False

    @field_validator("frame")
    @classmethod
    def frame_size_limit(cls, v: str) -> str:
        if len(v) > MAX_FRAME_BYTES * 4 // 3:
            raise ValueError(f"Frame excede el límite de {MAX_FRAME_BYTES // (1024 * 1024)} MB")
        return v


class DetectionResult(BaseModel):
    class_name: str
    confidence: float
    bbox: list[float]   # [x1, y1, x2, y2]
    tracking_id: str | None = None


class DetectResponse(BaseModel):
    detections: list[DetectionResult]
    processing_time_ms: float


class CameraInfo(BaseModel):
    id: str
    label: str
    type: str
