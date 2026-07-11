from .model import get_model
import numpy as np


def detect(frame: np.ndarray, confidence_threshold: float = 0.5) -> list[dict]:
    model = get_model()
    results = model.predict(frame, conf=confidence_threshold, verbose=False)

    detections = []
    for result in results:
        for box in result.boxes:
            cls_id = int(box.cls[0])
            detections.append({
                "class_name": model.names[cls_id],
                "confidence": float(box.conf[0]),
                "bbox": box.xyxy[0].tolist(),
            })

    return detections
