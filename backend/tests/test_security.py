from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.core.config import get_settings
from app.core.security import (
    TokenError,
    create_token,
    decode_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.schemas.auth import RegisterRequest


@pytest.fixture(autouse=True)
def configured_settings(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql+asyncpg://seniorhub:password@localhost:5432/seniorhub",
    )
    monkeypatch.setenv("JWT_SECRET_KEY", "test-only-signing-key-that-is-at-least-32-chars")
    monkeypatch.setenv("ENVIRONMENT", "test")
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


def test_argon2_password_hash_verifies_without_storing_plaintext() -> None:
    password_hash = hash_password("a-long-test-password-2026")

    assert password_hash.startswith("$argon2id$")
    assert password_hash != "a-long-test-password-2026"
    assert verify_password("a-long-test-password-2026", password_hash)
    assert not verify_password("incorrect-password", password_hash)


def test_refresh_token_hash_is_stable_and_not_the_token() -> None:
    token = "signed-refresh-token"

    assert hash_refresh_token(token) == hash_refresh_token(token)
    assert hash_refresh_token(token) != token


def test_access_and_refresh_token_types_are_not_interchangeable() -> None:
    now = datetime.now(UTC)
    token = create_token(
        subject=uuid4(),
        token_type="access",
        expires_at=now + timedelta(minutes=5),
        token_id=uuid4(),
    )

    assert decode_token(token, expected_type="access")["typ"] == "access"
    with pytest.raises(TokenError):
        decode_token(token, expected_type="refresh")


def test_short_jwt_secret_is_rejected(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("JWT_SECRET_KEY", "too-short")
    get_settings.cache_clear()

    with pytest.raises(ValueError, match="at least 32 characters"):
        get_settings()


def test_public_registration_cannot_assign_admin_role() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="admin@example.org",
            full_name="Admin Account",
            password="long-enough-password",
            role="admin",
        )


def test_registration_trims_profile_name_but_preserves_password_whitespace() -> None:
    request = RegisterRequest(
        email="Senior@example.org",
        full_name="  Senior User  ",
        password="  twelve-plus-char-password  ",
    )

    assert request.email == "senior@example.org"
    assert request.full_name == "Senior User"
    assert request.password == "  twelve-plus-char-password  "


def test_production_settings_reject_wildcard_hosts(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("TRUSTED_HOSTS", "*.example.org")
    get_settings.cache_clear()

    with pytest.raises(ValueError, match="wildcard"):
        get_settings()
