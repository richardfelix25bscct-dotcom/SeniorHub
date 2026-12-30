from fastapi import APIRouter, HTTPException, status

from app.data.schemes import GOVERNMENT_SCHEMES
from app.schemas.schemes import GovernmentSchemeRead

router = APIRouter()


@router.get("", response_model=list[GovernmentSchemeRead])
async def list_schemes() -> list[GovernmentSchemeRead]:
    return list(GOVERNMENT_SCHEMES)


@router.get("/{scheme_id}", response_model=GovernmentSchemeRead)
async def get_scheme(scheme_id: str) -> GovernmentSchemeRead:
    scheme = next((item for item in GOVERNMENT_SCHEMES if item.id == scheme_id), None)
    if scheme is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scheme not found.",
        )
    return scheme
