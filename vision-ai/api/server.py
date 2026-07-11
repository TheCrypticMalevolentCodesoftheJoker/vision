import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from inference.model import get_model
from api.routes.health import router as health_router
from api.routes.detection import router as detection_router
from api.routes.cameras import router as cameras_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_model()
    yield


app = FastAPI(title="Vision AI Server", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "app://.", "file://"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(detection_router)
app.include_router(cameras_router)


if __name__ == "__main__":
    uvicorn.run("api.server:app", host="127.0.0.1", port=8765, reload=False)
