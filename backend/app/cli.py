import argparse
import asyncio

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.db.session import SessionFactory, engine
from app.models import Role, User


async def grant_admin(email: str) -> None:
    async with SessionFactory() as db:
        normalized_email = email.strip().casefold()
        user = await db.scalar(select(User).where(User.email == normalized_email))
        if user is None:
            raise SystemExit(
                "No matching Supabase Auth profile exists. Create and confirm the account first."
            )

        admin_role = await db.get(Role, "admin")
        if admin_role is None:
            raise SystemExit("Database roles are missing. Run `alembic upgrade head` first.")
        if admin_role not in user.roles:
            user.roles.append(admin_role)
            try:
                await db.commit()
            except IntegrityError:
                await db.rollback()
                raise
        print(f"Granted the admin role to {normalized_email} ({user.id}).")
    await engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Manage privileged SeniorHub roles.")
    subparsers = parser.add_subparsers(dest="command", required=True)
    grant_admin_parser = subparsers.add_parser(
        "grant-admin",
        help="Grant admin to an existing Supabase Auth user.",
    )
    grant_admin_parser.add_argument("--email", required=True)
    args = parser.parse_args()

    try:
        email = str(TypeAdapter(EmailStr).validate_python(args.email)).casefold()
    except ValidationError as error:
        parser.error(f"Invalid email: {error}")
    asyncio.run(grant_admin(email))


if __name__ == "__main__":
    main()
