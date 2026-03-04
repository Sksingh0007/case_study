import pytest
from fastapi import status

class TestAuthentication:
    
    def test_signup_success(self, client, mock_keycloak):
        response = client.post(
            "/signup",
            data={
                "email": "newuser@example.com",
                "password": "password123",
                "name": "New User"
            }
        )
        assert response.status_code == status.HTTP_200_OK
        assert "access_token" in response.json()
        assert response.json()["token_type"] == "bearer"
    
    def test_signup_duplicate_email(self, client, mock_keycloak, test_user):
        response = client.post(
            "/signup",
            data={
                "email": "test@example.com",
                "password": "password123",
                "name": "Test User"
            }
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "already exists" in response.json()["detail"]
    
    def test_login_success(self, client, mock_keycloak, test_user):
        response = client.post(
            "/login",
            data={
                "email": "test@example.com",
                "password": "password123"
            }
        )
        assert response.status_code == status.HTTP_200_OK
        assert "access_token" in response.json()
        assert response.json()["token_type"] == "bearer"
    
    def test_login_invalid_credentials(self, client, mock_keycloak):
        mock_keycloak['openid'].token.side_effect = Exception("Invalid credentials")
        response = client.post(
            "/login",
            data={
                "email": "wrong@example.com",
                "password": "wrongpassword"
            }
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
    
    def test_logout(self, client, auth_headers_user, test_user):
        response = client.post("/logout", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        assert "logged out" in response.json()["message"]
