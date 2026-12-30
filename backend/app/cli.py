import argparse
import asyncio
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select

from app.core.security import hash_password, normalize_email
from app.db.session import SessionFactory, engine
from app.models import Role, User


async def create_admin(email: str, full_name: str, password: str) -> None:
    async with SessionFactory() as db:
        normalized_email = normalize_email(email)
        existing = await db.scalar(select(User.id).where(User.email == normalized_email))
        if existing is not None:
            raise SystemExit("That email already belongs to an account; no role was changed.")

        admin_role = await db.get(Role, "admin")
        if admin_role is None:
            raise SystemExit("Database roles are missing. Run `alembic upgrade head` first.")
        admin = User(
            email=normalized_email,
            full_name=full_name.strip(),
            password_hash=hash_password(password),
            roles=[admin_role],
        )
        db.add(admin)
        await db.commit()
        print(f"Provisioned admin account {normalized_email} ({admin.id}).")
    await engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Provision a SeniorHub administrator.")
    parser.add_argument("--email", required=True)
    parser.add_argument("--full-name", required=True)
    args = parser.parse_args()

    try:
        email = str(TypeAdapter(EmailStr).validate_python(args.email))
    except ValidationError as error:
        parser.error(f"Invalid email: {error}")
    full_name = args.full_name.strip()
    if not 2 <= len(full_name) <= 120:
        parser.error("Full name must be 2-120 characters.")
    password = getpass("Admin password (12-128 characters): ")
    confirmation = getpass("Confirm admin password: ")
    if password != confirmation:
        parser.error("Passwords do not match.")
    if not 12 <= len(password) <= 128:
        parser.error("Password must be 12-128 characters.")
    asyncio.run(create_admin(email, full_name, password))


if __name__ == "__main__":
    main()
