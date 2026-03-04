import pytest
from fastapi import status

class TestUser:
    
    def test_get_current_user(self, client, auth_headers_user, test_user):
        response = client.get("/user/me", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["email"] == "test@example.com"
        assert data["name"] == "Test User"
    
    def test_get_user_by_id_as_admin(self, client, auth_headers_admin, test_user, admin_user):
        response = client.get(f"/user/{test_user.id}", headers=auth_headers_admin)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_user.id
        assert data["email"] == test_user.email
    
    def test_get_user_by_id_as_non_admin(self, client, auth_headers_user, test_user):
        response = client.get(f"/user/{test_user.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_get_all_users_as_admin(self, client, auth_headers_admin, test_user, admin_user):
        response = client.get("/user/", headers=auth_headers_admin)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
    
    def test_get_all_users_as_non_admin(self, client, auth_headers_user):
        response = client.get("/user/", headers=auth_headers_user)
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_get_current_user_without_auth(self, client):
        response = client.get("/user/me")
        assert response.status_code == status.HTTP_403_FORBIDDEN
