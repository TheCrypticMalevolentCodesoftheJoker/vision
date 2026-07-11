import cv2
from dataclasses import dataclass


@dataclass
class CameraDevice:
    id: str
    label: str
    type: str   # 'integrated' | 'usb' | 'ip'


def list_cameras(max_index: int = 4) -> list[CameraDevice]:
    """Enumera cámaras disponibles probando índices 0..max_index."""
    cameras = []
    for i in range(max_index):
        cap = cv2.VideoCapture(i, cv2.CAP_DSHOW)
        if cap is not None and cap.isOpened():
            label = f"Cámara {i}" if i > 0 else "Cámara integrada"
            kind = "integrated" if i == 0 else "usb"
            cameras.append(CameraDevice(id=str(i), label=label, type=kind))
            cap.release()
    return cameras


def open_camera(camera_id: str) -> cv2.VideoCapture:
    """Abre una cámara por ID (índice entero o URL RTSP)."""
    if camera_id.startswith("rtsp://") or camera_id.startswith("http://"):
        return cv2.VideoCapture(camera_id)
    return cv2.VideoCapture(int(camera_id), cv2.CAP_DSHOW)
