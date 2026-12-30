import hashlib
import hmac
import math
from datetime import UTC, datetime
from uuid import uuid4

from fastapi import HTTPException, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import (
    create_token,
    hash_refresh_token,
    new_access_expiry,
    new_refresh_expiry,
)
from app.models import AuthSession, User
from app.schemas.auth import TokenResponse
from app.schemas.users import UserRead

LOGIN_LIMIT = 10


def build_user_read(user: User) -> UserRead:
    return UserRead(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        roles=[role.name for role in user.roles],
        is_active=user.is_active,
    )


async def issue_token_pair(db: AsyncSession, user: User) -> TokenResponse:
    session_id = uuid4()
    access_expiry = new_access_expiry()
    refresh_expiry = new_refresh_expiry()
    role_names = [role.name for role in user.roles]

    access_token = create_token(
        subject=user.id,
        token_type="access",
        expires_at=access_expiry,
        token_id=uuid4(),
        roles=role_names,
    )
    refresh_token = create_token(
        subject=user.id,
        token_type="refresh",
        expires_at=refresh_expiry,
        token_id=session_id,
    )

    db.add(
        AuthSession(
            id=session_id,
            user_id=user.id,
            refresh_token_hash=hash_refresh_token(refresh_token),
            expires_at=refresh_expiry,
        )
    )
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=int((access_expiry - datetime.now(UTC)).total_seconds()),
        user=build_user_read(user),
    )


def issue_rotated_token_pair(
    *,
    user: User,
    refresh_token: str,
) -> TokenResponse:
    access_expiry = new_access_expiry()
    access_token = create_token(
        subject=user.id,
        token_type="access",
        expires_at=access_expiry,
        token_id=uuid4(),
        roles=[role.name for role in user.roles],
    )
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=int((access_expiry - datetime.now(UTC)).total_seconds()),
        user=build_user_read(user),
    )


async def consume_login_limit(db: AsyncSession, normalized_email: str) -> None:
    settings = get_settings()
    fingerprint = hmac.new(
        settings.jwt_secret_key.get_secret_value().encode(),
        f"login:{normalized_email}".encode(),
        hashlib.sha256,
    ).hexdigest()

    result = await db.execute(
        text(
            """
            INSERT INTO login_rate_limits (fingerprint, window_started_at, attempts)
            VALUES (:fingerprint, now(), 1)
            ON CONFLICT (fingerprint) DO UPDATE SET
              attempts = CASE
                WHEN login_rate_limits.window_started_at <= now() - INTERVAL '15 minutes'
                  THEN 1
                ELSE login_rate_limits.attempts + 1
              END,
              window_started_at = CASE
                WHEN login_rate_limits.window_started_at <= now() - INTERVAL '15 minutes'
                  THEN now()
                ELSE login_rate_limits.window_started_at
              END
            RETURNING attempts, window_started_at + INTERVAL '15 minutes' AS reset_at
            """
        ),
        {"fingerprint": fingerprint},
    )
    limit = result.mappings().one()
    await db.commit()
    if limit["attempts"] > LOGIN_LIMIT:
        retry_after = max(
            1,
            math.ceil((limit["reset_at"] - datetime.now(UTC)).total_seconds()),
        )
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many sign-in attempts. Try again later.",
            headers={"Retry-After": str(retry_after)},
        )
