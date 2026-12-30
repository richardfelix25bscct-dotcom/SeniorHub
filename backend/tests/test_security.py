from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from jwt import PyJWKClientConnectionError

from app.core import security
from app.core.config import get_settings
from app.core.security import JwksUnavailableError, TokenError, user_id_from_claims


@pytest.fixture(autouse=True)
def configured_settings(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql+asyncpg://seniorhub:password@localhost:5432/seniorhub",
    )
    monkeypatch.setenv("SUPABASE_URL", "https://project-ref.supabase.co")
    monkeypatch.setenv("ENVIRONMENT", "test")
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


def test_supabase_issuer_and_jwks_endpoint_derive_from_project_url() -> None:
    settings = get_settings()

    assert settings.supabase_issuer == "https://project-ref.supabase.co/auth/v1"
    assert (
        settings.supabase_jwks_url
        == "https://project-ref.supabase.co/auth/v1/.well-known/jwks.json"
    )


def test_authenticated_claims_return_supabase_user_id() -> None:
    user_id = uuid4()

    assert user_id_from_claims({"sub": str(user_id), "role": "authenticated"}) == user_id


@pytest.mark.parametrize(
    "claims",
    [
        {"sub": str(uuid4()), "role": "anon"},
        {"sub": str(uuid4()), "role": "service_role"},
        {"sub": str(uuid4()), "role": "authenticated", "is_anonymous": True},
        {"sub": "not-a-uuid", "role": "authenticated"},
        {"role": "authenticated"},
    ],
)
def test_non_user_or_malformed_claims_are_rejected(claims: dict[str, object]) -> None:
    with pytest.raises(TokenError):
        user_id_from_claims(claims)


def test_jwks_connection_failure_is_not_reported_as_bad_credentials(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class UnavailableJwksClient:
        def get_signing_key_from_jwt(self, token: str) -> object:
            raise PyJWKClientConnectionError("unavailable")

    monkeypatch.setattr(
        security,
        "get_jwks_client",
        lambda _url: UnavailableJwksClient(),
    )

    with pytest.raises(JwksUnavailableError):
        security.decode_token("token")


def test_supabase_token_signature_issuer_audience_and_role_are_validated(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    settings = get_settings()
    user_id = uuid4()
    signing_key = ec.generate_private_key(ec.SECP256R1())
    now = datetime.now(UTC)

    class SigningKey:
        key = signing_key.public_key()

    class LocalJwksClient:
        def get_signing_key_from_jwt(self, token: str) -> object:
            return SigningKey()

    monkeypatch.setattr(security, "get_jwks_client", lambda _url: LocalJwksClient())
    claims = {
        "sub": str(user_id),
        "role": "authenticated",
        "iss": settings.supabase_issuer,
        "aud": "authenticated",
        "iat": now,
        "exp": now + timedelta(minutes=5),
    }

    token = jwt.encode(claims, signing_key, algorithm="ES256")

    assert security.user_id_from_claims(security.decode_token(token)) == user_id

    claims["aud"] = "service_role"
    invalid_audience_token = jwt.encode(claims, signing_key, algorithm="ES256")
    with pytest.raises(TokenError):
        security.decode_token(invalid_audience_token)


def test_production_settings_reject_wildcard_hosts(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("TRUSTED_HOSTS", "*.example.org")
    get_settings.cache_clear()

    with pytest.raises(ValueError, match="wildcard"):
        get_settings()
