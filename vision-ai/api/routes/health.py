from fastapi import APIRouter
from inference.model import get_model

router = APIRouter()


@router.get("/health")
def health():
    try:
        model = get_model()
        device_type = model.device.type  # e.g., 'cpu', 'cuda', 'mps'
        device = "GPU" if any(x in device_type for x in ["cuda", "mps", "gpu"]) else "CPU"
    except Exception:
        device = "CPU"
    return {"status": "ok", "service": "vision-ai", "device": device}
