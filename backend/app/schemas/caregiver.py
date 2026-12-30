from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class CaregiverLinkCreate(BaseModel):
    senior_id: UUID


class CaregiverLinkRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    senior_id: UUID
    caregiver_id: UUID
    status: Literal["pending", "approved", "revoked"]
    created_at: datetime
    updated_at: datetime
