"""User management endpoint tests."""

from httpx import AsyncClient

from app.models.user import User
from tests.conftest import auth_header


async def test_student_can_update_own_profile(client: AsyncClient, student: User) -> None:
    response = await client.patch(
        "/api/v1/users/me",
        json={"full_name": "Renamed", "notification_preferences": {"email": False, "sms": True}},
        headers=auth_header(student),
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Renamed"
    assert response.json()["notification_preferences"] == {"email": False, "sms": True}


async def test_change_password_checks_current_password(client: AsyncClient, student: User) -> None:
    wrong = await client.post(
        "/api/v1/users/me/change-password",
        json={"current_password": "nope", "new_password": "newpassword1"},
        headers=auth_header(student),
    )
    assert wrong.status_code == 400

    ok = await client.post(
        "/api/v1/users/me/change-password",
        json={"current_password": "password123", "new_password": "newpassword1"},
        headers=auth_header(student),
    )
    assert ok.status_code == 200


async def test_admin_lists_and_filters_users(
    client: AsyncClient, admin: User, worker: User, student: User
) -> None:
    everyone = await client.get("/api/v1/users", headers=auth_header(admin))
    assert everyone.status_code == 200
    assert {u["email"] for u in everyone.json()} == {admin.email, worker.email, student.email}

    workers = await client.get("/api/v1/users?role=worker", headers=auth_header(admin))
    assert [u["email"] for u in workers.json()] == [worker.email]


async def test_non_admin_cannot_list_users(client: AsyncClient, worker: User) -> None:
    response = await client.get("/api/v1/users", headers=auth_header(worker))
    assert response.status_code == 403


async def test_admin_deactivates_user(client: AsyncClient, admin: User, student: User) -> None:
    response = await client.patch(
        f"/api/v1/users/{student.id}", json={"is_active": False}, headers=auth_header(admin)
    )
    assert response.status_code == 200
    assert response.json()["is_active"] is False

    # A deactivated user's existing token stops working
    me = await client.get("/api/v1/users/me", headers=auth_header(student))
    assert me.status_code == 403


async def test_admin_cannot_deactivate_or_delete_self(client: AsyncClient, admin: User) -> None:
    deactivate = await client.patch(
        f"/api/v1/users/{admin.id}", json={"is_active": False}, headers=auth_header(admin)
    )
    assert deactivate.status_code == 400

    delete = await client.delete(f"/api/v1/users/{admin.id}", headers=auth_header(admin))
    assert delete.status_code == 400


async def test_admin_deletes_user(client: AsyncClient, admin: User, worker: User) -> None:
    response = await client.delete(f"/api/v1/users/{worker.id}", headers=auth_header(admin))
    assert response.status_code == 204
    missing = await client.get(f"/api/v1/users/{worker.id}", headers=auth_header(admin))
    assert missing.status_code == 404
