from datetime import UTC, datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user, require_roles
from app.db.session import get_db_session
from app.models import CaregiverRelationship, User
from app.schemas.caregiver import CaregiverLinkCreate, CaregiverLinkRead

router = APIRouter()


@router.get("", response_model=list[CaregiverLinkRead])
async def list_caregiver_links(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> list[CaregiverRelationship]:
    result = await db.execute(
        select(CaregiverRelationship)
        .where(
            or_(
                CaregiverRelationship.senior_id == user.id,
                CaregiverRelationship.caregiver_id == user.id,
            )
        )
        .order_by(CaregiverRelationship.created_at.desc())
    )
    return list(result.scalars().all())


@router.post("", response_model=CaregiverLinkRead, status_code=status.HTTP_201_CREATED)
async def request_caregiver_link(
    body: CaregiverLinkCreate,
    caregiver: User = Depends(require_roles("caregiver")),
    db: AsyncSession = Depends(get_db_session),
) -> CaregiverRelationship:
    is_senior = await db.scalar(
        text("SELECT public.is_active_senior(:senior_id)"),
        {"senior_id": body.senior_id},
    )
    if not is_senior or body.senior_id == caregiver.id:
        raise HTTPException(status_code=404, detail="Senior account not found.")

    existing = await db.scalar(
        select(CaregiverRelationship).where(
            CaregiverRelationship.senior_id == body.senior_id,
            CaregiverRelationship.caregiver_id == caregiver.id,
        )
    )
    if existing is not None:
        if existing.status == "revoked":
            existing.status = "pending"
            existing.updated_at = datetime.now(UTC)
            await db.flush()
            return existing
        raise HTTPException(status_code=409, detail="A caregiver link already exists.")

    link = CaregiverRelationship(senior_id=body.senior_id, caregiver_id=caregiver.id)
    db.add(link)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=409, detail="A caregiver link already exists.") from None
    return link


@router.patch("/{link_id}/approve", response_model=CaregiverLinkRead)
async def approve_caregiver_link(
    link_id: UUID,
    senior: User = Depends(require_roles("senior")),
    db: AsyncSession = Depends(get_db_session),
) -> CaregiverRelationship:
    link = await db.scalar(
        select(CaregiverRelationship).where(CaregiverRelationship.id == link_id).with_for_update()
    )
    if link is None or link.senior_id != senior.id:
        raise HTTPException(status_code=404, detail="Caregiver request not found.")
    if link.status != "pending":
        raise HTTPException(status_code=409, detail="This caregiver request is not pending.")
    link.status = "approved"
    link.updated_at = datetime.now(UTC)
    await db.flush()
    return link


@router.patch("/{link_id}/revoke", response_model=CaregiverLinkRead)
async def revoke_caregiver_link(
    link_id: UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> CaregiverRelationship:
    link = await db.scalar(
        select(CaregiverRelationship).where(CaregiverRelationship.id == link_id).with_for_update()
    )
    if link is None or user.id not in (link.senior_id, link.caregiver_id):
        raise HTTPException(status_code=404, detail="Caregiver link not found.")
    if link.status == "revoked":
        return link
    link.status = "revoked"
    link.updated_at = datetime.now(UTC)
    await db.flush()
    return link
