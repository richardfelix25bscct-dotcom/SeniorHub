from fastapi import APIRouter, Depends

from app.api.dependencies import get_current_user
from app.schemas.schemes import EligibilityCheckRequest, EligibilityResultRead
from app.services.eligibility import check_eligibility

router = APIRouter()


@router.post(
    "/check",
    response_model=EligibilityResultRead,
    dependencies=[Depends(get_current_user)],
)
async def check_eligibility_route(
    responses: EligibilityCheckRequest,
) -> EligibilityResultRead:
    return EligibilityResultRead(matches=check_eligibility(responses))
