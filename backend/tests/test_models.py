from sqlalchemy.orm import configure_mappers

from app import models
from app.db.base import Base


def test_auth_models_register_tables_and_relationships() -> None:
    configure_mappers()

    assert {
        "users",
        "roles",
        "user_roles",
        "auth_sessions",
        "caregiver_relationships",
        "login_rate_limits",
    }.issubset(Base.metadata.tables)
    assert models.User.__tablename__ == "users"
    assert any(
        foreign_key.target_fullname == "users.id"
        for foreign_key in Base.metadata.tables["auth_sessions"].foreign_keys
    )
    assert len(Base.metadata.tables["user_roles"].primary_key.columns) == 2
    assert len(Base.metadata.tables["caregiver_relationships"].foreign_keys) == 2
