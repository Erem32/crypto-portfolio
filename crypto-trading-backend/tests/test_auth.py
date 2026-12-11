from fastapi.testclient import TestClient

CREDENTIALS = {"email": "new@example.com", "password": "password123"}


def test_register_creates_user_with_starting_cash(client: TestClient) -> None:
    response = client.post("/auth/register", json=CREDENTIALS)

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == CREDENTIALS["email"]
    assert body["cash_usd"] == 10_000
    assert "password" not in body
    assert "password_hash" not in body


def test_register_rejects_duplicate_email(client: TestClient) -> None:
    client.post("/auth/register", json=CREDENTIALS)

    response = client.post("/auth/register", json=CREDENTIALS)

    assert response.status_code == 409


def test_login_returns_token_that_works_for_me(client: TestClient) -> None:
    client.post("/auth/register", json=CREDENTIALS)

    login = client.post("/auth/login", json=CREDENTIALS)
    assert login.status_code == 200
    token = login.json()["access_token"]

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == CREDENTIALS["email"]


def test_login_rejects_wrong_password(client: TestClient) -> None:
    client.post("/auth/register", json=CREDENTIALS)

    response = client.post(
        "/auth/login",
        json={"email": CREDENTIALS["email"], "password": "wrong-password"},
    )

    assert response.status_code == 401


def test_me_requires_a_valid_token(client: TestClient) -> None:
    response = client.get("/auth/me", headers={"Authorization": "Bearer not-a-jwt"})

    assert response.status_code == 401
