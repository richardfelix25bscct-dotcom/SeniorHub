from fastapi import APIRouter

from app.api.routes import auth, caregivers, users

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(caregivers.router, prefix="/caregiver-links", tags=["caregiver links"])
