from sqlalchemy.orm import configure_mappers

from app import models
from app.db.base import Base


def test_auth_models_register_tables_and_relationships() -> None:
    configure_mappers()

    assert {
        "user_profiles",
        "roles",
        "user_roles",
        "caregiver_relationships",
    }.issubset(Base.metadata.tables)
    assert models.User.__tablename__ == "user_profiles"
    assert Base.metadata.tables["user_profiles"].c.id.primary_key
    assert len(Base.metadata.tables["user_roles"].primary_key.columns) == 2
    assert len(Base.metadata.tables["caregiver_relationships"].foreign_keys) == 2
    assert {
        foreign_key.target_fullname
        for foreign_key in Base.metadata.tables["caregiver_relationships"].foreign_keys
    } == {"user_profiles.id"}
