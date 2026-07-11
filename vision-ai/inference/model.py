import sys
from pathlib import Path
from ultralytics import YOLO

# Cuando corre como .exe (PyInstaller), los archivos se extraen a sys._MEIPASS
# Cuando corre como script Python normal, usamos la ruta relativa del proyecto
if getattr(sys, 'frozen', False):
    _BASE = Path(sys._MEIPASS)
else:
    _BASE = Path(__file__).parent.parent

_MODEL_PATH = _BASE / "models" / "yolov8.pt"
_model: YOLO | None = None


def get_model() -> YOLO:
    global _model
    if _model is None:
        if not _MODEL_PATH.exists():
            raise FileNotFoundError(f"Modelo no encontrado: {_MODEL_PATH}")
        _model = YOLO(str(_MODEL_PATH))
    return _model
