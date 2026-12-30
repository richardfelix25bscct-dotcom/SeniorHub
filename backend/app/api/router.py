from fastapi import APIRouter

from app.api.routes import caregivers, eligibility, schemes, users

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(schemes.router, prefix="/schemes", tags=["schemes"])
api_router.include_router(eligibility.router, prefix="/eligibility", tags=["eligibility"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(caregivers.router, prefix="/caregiver-links", tags=["caregiver links"])
