from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings


@pytest.fixture
def api_client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql+asyncpg://seniorhub:password@localhost:5432/seniorhub",
    )
    monkeypatch.setenv("SUPABASE_URL", "https://project-ref.supabase.co")
    monkeypatch.setenv("ENVIRONMENT", "test")
    get_settings.cache_clear()
    from app.api.dependencies import get_current_user
    from app.main import app

    app.dependency_overrides[get_current_user] = lambda: None
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()
    get_settings.cache_clear()


def test_schemes_endpoint_returns_camel_case_catalog(api_client: TestClient) -> None:
    response = api_client.get("/api/v1/schemes")

    assert response.status_code == 200
    schemes = response.json()
    assert len(schemes) == 5
    assert schemes[0]["id"] == "ignaps"
    assert schemes[0]["applicationUrl"].startswith("https://")
    assert response.headers["Cache-Control"] == "no-store"


def test_scheme_detail_endpoint_and_missing_scheme_response(api_client: TestClient) -> None:
    response = api_client.get("/api/v1/schemes/pmjay")
    missing = api_client.get("/api/v1/schemes/unknown")

    assert response.status_code == 200
    assert response.json()["name"] == "Ayushman Bharat - PM-JAY"
    assert missing.status_code == 404


def test_eligibility_endpoint_returns_server_evaluated_matches(api_client: TestClient) -> None:
    response = api_client.post(
        "/api/v1/eligibility/check",
        json={
            "age": 65,
            "householdMeetsIncomeCriteria": "not_sure",
            "familyListedForPmjay": "no",
            "interestedInSavingsScheme": "yes",
            "interestedInRailBenefits": "no",
            "interestedInTaxBenefits": "no",
        },
    )

    assert response.status_code == 200
    assert response.json()["matches"] == [
        {"schemeId": "ignaps", "reason": "pension", "needsVerification": True},
        {"schemeId": "shg", "reason": "savings", "needsVerification": True},
    ]


def test_eligibility_endpoint_rejects_invalid_answers(api_client: TestClient) -> None:
    response = api_client.post(
        "/api/v1/eligibility/check",
        json={
            "age": 0,
            "householdMeetsIncomeCriteria": "not_sure",
            "familyListedForPmjay": "no",
            "interestedInSavingsScheme": "no",
            "interestedInRailBenefits": "no",
            "interestedInTaxBenefits": "no",
        },
    )

    assert response.status_code == 422


def test_eligibility_endpoint_requires_authentication(api_client: TestClient) -> None:
    api_client.app.dependency_overrides.clear()

    response = api_client.post(
        "/api/v1/eligibility/check",
        json={
            "age": 65,
            "householdMeetsIncomeCriteria": "yes",
            "familyListedForPmjay": "no",
            "interestedInSavingsScheme": "no",
            "interestedInRailBenefits": "no",
            "interestedInTaxBenefits": "no",
        },
    )

    assert response.status_code == 401
