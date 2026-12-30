from functools import lru_cache
from typing import Literal

from pydantic import PostgresDsn, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    database_url: PostgresDsn
    jwt_secret_key: SecretStr
    jwt_issuer: str = "seniorhub-api"
    jwt_audience: str = "seniorhub-mobile"
    access_token_minutes: int = 15
    refresh_token_days: int = 30
    environment: Literal["development", "test", "production"] = "development"
    cors_origins: str = ""
    trusted_hosts: str = ""

    @field_validator("access_token_minutes")
    @classmethod
    def validate_access_token_minutes(cls, value: int) -> int:
        if not 1 <= value <= 60:
            raise ValueError("Access tokens must expire within 1 to 60 minutes.")
        return value

    @field_validator("refresh_token_days")
    @classmethod
    def validate_refresh_token_days(cls, value: int) -> int:
        if not 1 <= value <= 90:
            raise ValueError("Refresh token lifetime must be between 1 and 90 days.")
        return value

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        if len(self.jwt_secret_key.get_secret_value()) < 32:
            raise ValueError("JWT_SECRET_KEY must contain at least 32 characters.")
        if self.environment == "production" and not self.trusted_hosts.strip():
            raise ValueError("TRUSTED_HOSTS must be set in production.")
        if self.environment == "production" and any("*" in host for host in self.trusted_host_list):
            raise ValueError("TRUSTED_HOSTS cannot contain a wildcard in production.")
        if self.environment == "production" and any(
            "*" in origin for origin in self.cors_origin_list
        ):
            raise ValueError("CORS_ORIGINS cannot contain a wildcard in production.")
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def trusted_host_list(self) -> list[str]:
        return [host.strip() for host in self.trusted_hosts.split(",") if host.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
