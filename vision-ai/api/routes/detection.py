import time
from fastapi import APIRouter, HTTPException

from api.schemas import DetectRequest, DetectResponse, DetectionResult
from inference.detector import detect
from inference.tracker import track
from inference.frame_utils import decode_frame

router = APIRouter()


@router.post("/detect", response_model=DetectResponse)
def run_detection(req: DetectRequest):
    try:
        frame = decode_frame(req.frame)
    except Exception:
        raise HTTPException(status_code=400, detail="Frame inválido (se esperaba base64 JPEG)")

    t0 = time.perf_counter()
    raw = track(frame, confidence_threshold=req.confidence) if req.use_tracking \
        else detect(frame, confidence_threshold=req.confidence)
    elapsed_ms = (time.perf_counter() - t0) * 1000

    results = [
        DetectionResult(
            class_name=d["class_name"],
            confidence=d["confidence"],
            bbox=d["bbox"],
            tracking_id=d.get("tracking_id"),
        )
        for d in raw
    ]
    return DetectResponse(detections=results, processing_time_ms=round(elapsed_ms, 2))
