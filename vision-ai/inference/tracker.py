from .model import get_model
import numpy as np


def track(frame: np.ndarray, confidence_threshold: float = 0.5) -> list[dict]:
    model = get_model()
    results = model.track(frame, conf=confidence_threshold, persist=True, verbose=False)

    tracked = []
    for result in results:
        if result.boxes.id is None:
            continue
        for box, track_id in zip(result.boxes, result.boxes.id.int().tolist()):
            cls_id = int(box.cls[0])
            tracked.append({
                "tracking_id": str(track_id),
                "class_name": model.names[cls_id],
                "confidence": float(box.conf[0]),
                "bbox": box.xyxy[0].tolist(),
            })

    return tracked
