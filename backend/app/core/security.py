from functools import lru_cache
from uuid import UUID

import jwt
from jwt import (
    InvalidTokenError,
    PyJWKClient,
    PyJWKClientConnectionError,
    PyJWKClientError,
)

from app.core.config import get_settings


class TokenError(ValueError):
    pass


class JwksUnavailableError(RuntimeError):
    pass


@lru_cache(maxsize=8)
def get_jwks_client(url: str) -> PyJWKClient:
    return PyJWKClient(url, timeout=5)


def decode_token(token: str) -> dict[str, object]:
    settings = get_settings()
    try:
        jwks_client = get_jwks_client(settings.supabase_jwks_url)
        signing_key = jwks_client.get_signing_key_from_jwt(token)
    except PyJWKClientConnectionError as error:
        raise JwksUnavailableError("Supabase signing keys are unavailable.") from error
    except (InvalidTokenError, PyJWKClientError) as error:
        raise TokenError("Invalid bearer token.") from error

    try:
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["ES256", "RS256"],
            issuer=settings.supabase_issuer,
            audience="authenticated",
            options={"require": ["exp", "iat", "sub", "iss", "aud", "role"]},
        )
    except InvalidTokenError as error:
        raise TokenError("Invalid bearer token.") from error

    user_id_from_claims(claims)
    return claims


def user_id_from_claims(claims: dict[str, object]) -> UUID:
    if claims.get("role") != "authenticated" or claims.get("is_anonymous") is True:
        raise TokenError("Invalid bearer token.")
    subject = claims.get("sub")
    if not isinstance(subject, str):
        raise TokenError("Invalid bearer token.")
    try:
        return UUID(subject)
    except ValueError as error:
        raise TokenError("Invalid bearer token.") from error
