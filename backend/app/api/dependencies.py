import asyncio
from collections.abc import Callable

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.security import (
    JwksUnavailableError,
    TokenError,
    decode_token,
    user_id_from_claims,
)
from app.db.session import get_db_session, set_authenticated_db_context
from app.models import User

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db_session),
) -> User:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise unauthorized
    try:
        claims = await asyncio.to_thread(decode_token, credentials.credentials)
        user_id = user_id_from_claims(claims)
    except JwksUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is temporarily unavailable.",
            headers={"Retry-After": "5"},
        ) from None
    except TokenError:
        raise unauthorized from None

    await set_authenticated_db_context(db, user_id)
    result = await db.execute(
        select(User)
        .options(selectinload(User.roles))
        .where(User.id == user_id, User.is_active.is_(True))
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise unauthorized
    return user


def require_roles(*allowed_roles: str) -> Callable:
    async def enforce_role(
        user: User = Depends(get_current_user),
    ) -> User:
        if not {role.name for role in user.roles}.intersection(allowed_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action.",
            )
        return user

    return enforce_role
