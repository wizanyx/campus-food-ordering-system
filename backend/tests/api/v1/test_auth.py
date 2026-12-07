"""Authentication and registration endpoint tests."""

from httpx import AsyncClient

from app.models.user import User
from tests.conftest import PASSWORD, auth_header

STUDENT_PAYLOAD = {
    "email": "new.student@example.com",
    "full_name": "New Student",
    "password": "supersecret1",
    "college_id_number": "S7654321",
    "phone_number": "+13305559999",
}


async def test_register_student_then_login(client: AsyncClient) -> None:
    response = await client.post("/api/v1/auth/register/student", json=STUDENT_PAYLOAD)
    assert response.status_code == 201
    body = response.json()
    assert body["role"] == "student"
    assert body["email"] == STUDENT_PAYLOAD["email"]
    assert "hashed_password" not in body

    login = await client.post(
        "/api/v1/auth/login",
        json={"email": STUDENT_PAYLOAD["email"], "password": STUDENT_PAYLOAD["password"]},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    me = await client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["full_name"] == "New Student"


async def test_register_rejects_duplicate_email(client: AsyncClient, student: User) -> None:
    payload = STUDENT_PAYLOAD | {"email": student.email}
    response = await client.post("/api/v1/auth/register/student", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"


async def test_register_validates_input(client: AsyncClient) -> None:
    payload = STUDENT_PAYLOAD | {"password": "short", "phone_number": "abc"}
    response = await client.post("/api/v1/auth/register/student", json=payload)
    assert response.status_code == 422


async def test_login_with_wrong_password(client: AsyncClient, student: User) -> None:
    response = await client.post(
        "/api/v1/auth/login", json={"email": student.email, "password": "wrong-password"}
    )
    assert response.status_code == 401


async def test_login_returns_working_token_for_each_role(
    client: AsyncClient, student: User, worker: User, admin: User
) -> None:
    for user in (student, worker, admin):
        login = await client.post(
            "/api/v1/auth/login", json={"email": user.email, "password": PASSWORD}
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        me = await client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {token}"})
        assert me.json()["role"] == user.role.value


async def test_inactive_user_cannot_login(client: AsyncClient, make_user) -> None:  # type: ignore[no-untyped-def]
    user = await make_user(is_active=False)
    response = await client.post(
        "/api/v1/auth/login", json={"email": user.email, "password": PASSWORD}
    )
    assert response.status_code == 401


async def test_protected_route_requires_valid_token(client: AsyncClient) -> None:
    assert (await client.get("/api/v1/users/me")).status_code in (401, 403)
    bad = await client.get("/api/v1/users/me", headers={"Authorization": "Bearer not-a-jwt"})
    assert bad.status_code == 401


async def test_only_admins_can_create_staff(client: AsyncClient, worker: User, admin: User) -> None:
    payload = {"email": "w2@example.com", "full_name": "Worker Two", "password": "password123"}

    forbidden = await client.post(
        "/api/v1/auth/register/worker", json=payload, headers=auth_header(worker)
    )
    assert forbidden.status_code == 403

    created = await client.post(
        "/api/v1/auth/register/worker", json=payload, headers=auth_header(admin)
    )
    assert created.status_code == 201
    assert created.json()["role"] == "worker"
