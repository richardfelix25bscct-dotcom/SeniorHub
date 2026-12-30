import json
from collections.abc import AsyncIterator
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings

engine = create_async_engine(
    str(get_settings().database_url),
    pool_pre_ping=True,
)
SessionFactory = async_sessionmaker(engine, expire_on_commit=False)


async def get_db_session() -> AsyncIterator[AsyncSession]:
    async with SessionFactory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        else:
            await session.commit()


async def set_authenticated_db_context(session: AsyncSession, user_id: UUID) -> None:
    await session.execute(text("SET LOCAL ROLE authenticated"))
    claims = json.dumps({"sub": str(user_id), "role": "authenticated"})
    await session.execute(
        text(
            "SELECT set_config('request.jwt.claim.sub', :user_id, true), "
            "set_config('request.jwt.claims', :claims, true)"
        ),
        {"user_id": str(user_id), "claims": claims},
    )
