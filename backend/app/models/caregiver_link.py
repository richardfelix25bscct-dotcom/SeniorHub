from __future__ import annotations

from datetime import UTC, datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class CaregiverRelationship(Base):
    __tablename__ = "caregiver_relationships"
    __table_args__ = (
        UniqueConstraint("senior_id", "caregiver_id", name="uq_caregiver_relationship_pair"),
        CheckConstraint(
            "senior_id <> caregiver_id",
            name="ck_caregiver_relationship_distinct_users",
        ),
        CheckConstraint(
            "status IN ('pending', 'approved', 'revoked')",
            name="ck_caregiver_relationship_status",
        ),
        Index("ix_caregiver_relationships_caregiver_status", "caregiver_id", "status"),
    )

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    senior_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="CASCADE"),
        nullable=False,
    )
    caregiver_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="CASCADE"),
        nullable=False,
    )
    status: Mapped[str] = mapped_column(String(16), default="pending", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
        nullable=False,
    )

    senior: Mapped[User] = relationship(
        foreign_keys=[senior_id],
        back_populates="senior_links",
    )
    caregiver: Mapped[User] = relationship(
        foreign_keys=[caregiver_id],
        back_populates="caregiver_links",
    )
