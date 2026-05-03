from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

from app.api.health import router as health_router
from app.api.users import router as users_router
from app.api.uploads import router as uploads_router
from app.api.jobs import router as jobs_router

from app.db.session import engine
from app.db.models import Base

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(health_router, prefix="/health")
app.include_router(users_router, prefix="/users")
app.include_router(uploads_router, prefix="/uploads")
app.include_router(jobs_router, prefix="/jobs")