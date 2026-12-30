from fastapi import APIRouter, Depends

from app.api.dependencies import get_current_user
from app.models import User
from app.schemas.users import UserRead
from app.services.users import build_user_read

router = APIRouter()


@router.get("/me", response_model=UserRead)
async def read_current_user(
    user: User = Depends(get_current_user),
) -> UserRead:
    return build_user_read(user)
