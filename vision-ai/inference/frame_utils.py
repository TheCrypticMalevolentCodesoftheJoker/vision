import base64
import cv2
import numpy as np

MAX_FRAME_BYTES = 2 * 1024 * 1024  # 2 MB en base64


def decode_frame(b64_string: str) -> np.ndarray:
    raw = base64.b64decode(b64_string)
    arr = np.frombuffer(raw, dtype=np.uint8)
    frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if frame is None:
        raise ValueError("No se pudo decodificar el frame")
    return frame
