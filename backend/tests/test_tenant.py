import pytest
from fastapi import status
from unittest.mock import patch

class TestTenant:
    
    @patch('shop.repositories.tenant.user_has_realm_role')
    def test_create_tenant_as_admin(self, mock_role, client, auth_headers_admin, test_user, admin_user, mock_keycloak):
        mock_role.return_value = True
        response = client.post(
            "/tenant",
            json={
                "brand_name": "New Brand",
                "domain": "newbrand",
                "user_id": test_user.id
            },
            headers=auth_headers_admin
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["brand_name"] == "New Brand"
        assert data["domain"] == "newbrand"
    
    def test_create_tenant_as_non_admin(self, client, auth_headers_user, test_user):
        response = client.post(
            "/tenant",
            json={
                "brand_name": "New Brand",
                "domain": "newbrand",
                "user_id": test_user.id
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    @patch('shop.repositories.tenant.user_has_realm_role')
    def test_create_tenant_duplicate_domain(self, mock_role, client, auth_headers_admin, test_tenant, tenant_user, admin_user):
        mock_role.return_value = True
        response = client.post(
            "/tenant",
            json={
                "brand_name": "Another Brand",
                "domain": "testbrand",
                "user_id": tenant_user.id
            },
            headers=auth_headers_admin
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "already exists" in response.json()["detail"]
    
    @patch('shop.repositories.tenant.user_has_realm_role')
    def test_create_tenant_user_without_tenant_role(self, mock_role, client, auth_headers_admin, test_user, admin_user):
        mock_role.return_value = False
        response = client.post(
            "/tenant",
            json={
                "brand_name": "New Brand",
                "domain": "newbrand2",
                "user_id": test_user.id
            },
            headers=auth_headers_admin
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert "tenant role" in response.json()["detail"]
    
    def test_get_all_tenants_as_admin(self, client, auth_headers_admin, test_tenant, admin_user):
        response = client.get("/tenant", headers=auth_headers_admin)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
    
    def test_get_tenant_by_id(self, client, auth_headers_user, test_tenant, test_user):
        response = client.get(f"/tenant/{test_tenant.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_tenant.id
        assert data["domain"] == "testbrand"
    
    def test_get_tenant_not_found(self, client, auth_headers_user, test_user):
        response = client.get("/tenant/9999", headers=auth_headers_user)
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_delete_tenant_as_admin(self, client, auth_headers_admin, test_tenant, admin_user):
        response = client.delete(f"/tenant/{test_tenant.id}", headers=auth_headers_admin)
        assert response.status_code == status.HTTP_204_NO_CONTENT
    
    def test_delete_tenant_as_non_admin(self, client, auth_headers_user, test_tenant):
        response = client.delete(f"/tenant/{test_tenant.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_403_FORBIDDEN
