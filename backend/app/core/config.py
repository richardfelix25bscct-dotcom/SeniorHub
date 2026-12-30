from functools import lru_cache
from typing import Literal

from pydantic import AnyHttpUrl, PostgresDsn, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    database_url: PostgresDsn
    supabase_url: AnyHttpUrl
    environment: Literal["development", "test", "production"] = "development"
    cors_origins: str = ""
    trusted_hosts: str = ""

    @property
    def supabase_issuer(self) -> str:
        return f"{str(self.supabase_url).rstrip('/')}/auth/v1"

    @property
    def supabase_jwks_url(self) -> str:
        return f"{self.supabase_issuer}/.well-known/jwks.json"

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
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
