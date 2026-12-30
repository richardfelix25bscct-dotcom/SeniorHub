from datetime import UTC, datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.security import (
    TokenError,
    create_token,
    decode_token,
    hash_password,
    hash_refresh_token,
    new_refresh_expiry,
    normalize_email,
    password_needs_rehash,
    verify_password,
    verify_unknown_user_password,
)
from app.db.session import get_db_session
from app.models import AuthSession, Role, User
from app.schemas.auth import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse
from app.services.auth import (
    consume_login_limit,
    issue_rotated_token_pair,
    issue_token_pair,
)

router = APIRouter()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(
    body: RegisterRequest,
    db: AsyncSession = Depends(get_db_session),
) -> TokenResponse:
    normalized_email = normalize_email(str(body.email))
    existing = await db.scalar(select(User.id).where(User.email == normalized_email))
    if existing is not None:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    role = await db.get(Role, body.role.value)
    if role is None:
        raise HTTPException(
            status_code=503,
            detail="Account registration is temporarily unavailable.",
        )

    user = User(
        email=normalized_email,
        full_name=body.full_name,
        password_hash=hash_password(body.password),
        roles=[role],
    )
    db.add(user)
    try:
        await db.flush()
        token_pair = await issue_token_pair(db, user)
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists.",
        ) from None
    return token_pair


@router.post("/login", response_model=TokenResponse)
async def login(
    body: LoginRequest,
    db: AsyncSession = Depends(get_db_session),
) -> TokenResponse:
    normalized_email = normalize_email(str(body.email))
    await consume_login_limit(db, normalized_email)
    result = await db.execute(
        select(User).options(selectinload(User.roles)).where(User.email == normalized_email)
    )
    user = result.scalar_one_or_none()
    if user is None:
        verify_unknown_user_password(body.password)
        password_ok = False
    else:
        password_ok = verify_password(body.password, user.password_hash)
    if user is None or not user.is_active or not password_ok:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if password_needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
    token_pair = await issue_token_pair(db, user)
    await db.commit()
    return token_pair


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    body: RefreshRequest,
    db: AsyncSession = Depends(get_db_session),
) -> TokenResponse:
    try:
        claims = decode_token(body.refresh_token, expected_type="refresh")
        user_id = UUID(str(claims["sub"]))
        session_id = UUID(str(claims["jti"]))
    except (TokenError, ValueError, KeyError):
        raise HTTPException(status_code=401, detail="Invalid refresh token.") from None

    auth_session = await db.scalar(
        select(AuthSession).where(AuthSession.id == session_id).with_for_update()
    )
    now = datetime.now(UTC)
    if (
        auth_session is None
        or auth_session.user_id != user_id
        or auth_session.revoked_at is not None
        or auth_session.expires_at <= now
    ):
        raise HTTPException(status_code=401, detail="Invalid refresh token.")
    if auth_session.refresh_token_hash != hash_refresh_token(body.refresh_token):
        auth_session.revoked_at = now
        await db.commit()
        raise HTTPException(status_code=401, detail="Invalid refresh token.")

    user = await db.scalar(
        select(User)
        .options(selectinload(User.roles))
        .where(User.id == user_id, User.is_active.is_(True))
    )
    if user is None:
        auth_session.revoked_at = now
        await db.commit()
        raise HTTPException(status_code=401, detail="Invalid refresh token.")

    refresh_expiry = new_refresh_expiry()
    refreshed_token = create_token(
        subject=user.id,
        token_type="refresh",
        expires_at=refresh_expiry,
        token_id=auth_session.id,
    )
    auth_session.refresh_token_hash = hash_refresh_token(refreshed_token)
    auth_session.expires_at = refresh_expiry
    token_pair = issue_rotated_token_pair(
        user=user,
        refresh_token=refreshed_token,
    )
    await db.commit()
    return token_pair


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    body: RefreshRequest,
    db: AsyncSession = Depends(get_db_session),
) -> Response:
    try:
        claims = decode_token(body.refresh_token, expected_type="refresh")
        session_id = UUID(str(claims["jti"]))
        user_id = UUID(str(claims["sub"]))
    except (TokenError, ValueError, KeyError):
        raise HTTPException(status_code=401, detail="Invalid refresh token.") from None

    auth_session = await db.scalar(
        select(AuthSession)
        .where(AuthSession.id == session_id, AuthSession.user_id == user_id)
        .with_for_update()
    )
    if auth_session is not None and auth_session.revoked_at is None:
        auth_session.revoked_at = datetime.now(UTC)
        await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
