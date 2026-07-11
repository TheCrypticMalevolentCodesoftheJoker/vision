from fastapi import APIRouter
from camera.camera_service import list_cameras
from api.schemas import CameraInfo

router = APIRouter()


@router.get("/cameras", response_model=list[CameraInfo])
def get_cameras():
    return list_cameras()
