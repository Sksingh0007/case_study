import pytest
from fastapi import status
from unittest.mock import patch

class TestRoleBasedAccess:
    
    def test_admin_can_create_tenant(self, client, auth_headers_admin, test_user, admin_user):
        with patch('shop.repositories.tenant.user_has_realm_role', return_value=True):
            response = client.post(
                "/tenant",
                json={
                    "brand_name": "Admin Created",
                    "domain": "admincreated",
                    "user_id": test_user.id
                },
                headers=auth_headers_admin
            )
            assert response.status_code == status.HTTP_201_CREATED
    
    def test_user_cannot_create_tenant(self, client, auth_headers_user, test_user):
        response = client.post(
            "/tenant",
            json={
                "brand_name": "User Created",
                "domain": "usercreated",
                "user_id": test_user.id
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_admin_can_delete_tenant(self, client, auth_headers_admin, test_tenant, admin_user):
        response = client.delete(f"/tenant/{test_tenant.id}", headers=auth_headers_admin)
        assert response.status_code == status.HTTP_204_NO_CONTENT
    
    def test_user_cannot_delete_tenant(self, client, auth_headers_user, test_tenant):
        response = client.delete(f"/tenant/{test_tenant.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_tenant_can_create_product(self, client, auth_headers_tenant, test_category, test_tenant, tenant_user):
        response = client.post(
            "/product",
            data={
                "name": "Tenant Product",
                "description": "Created by tenant",
                "price": 99.99,
                "available_quantity": 10,
                "category_id": test_category.id
            },
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_201_CREATED
    
    def test_user_cannot_create_product(self, client, auth_headers_user, test_category):
        response = client.post(
            "/product",
            data={
                "name": "User Product",
                "description": "Created by user",
                "price": 99.99,
                "available_quantity": 10,
                "category_id": test_category.id
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_tenant_can_update_own_product(self, client, auth_headers_tenant, test_product, test_tenant, tenant_user):
        response = client.put(
            f"/product/{test_product.id}",
            data={"name": "Updated by Tenant"},
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_202_ACCEPTED
    
    def test_tenant_cannot_update_other_tenant_product(self, client, auth_headers_tenant, test_category, db, tenant_user):
        from shop.models import User, Tenant, Product
        
        other_user = User(name="Other Tenant", email="other@example.com", password="pass", keycloak_id="other_123")
        db.add(other_user)
        db.commit()
        
        other_tenant = Tenant(brand_name="Other Brand", domain="otherbrand", user_id=other_user.id)
        db.add(other_tenant)
        db.commit()
        
        other_product = Product(
            name="Other Product",
            description="Desc",
            price=50.0,
            available_quantity=10,
            category_id=test_category.id,
            tenant_id=other_tenant.id
        )
        db.add(other_product)
        db.commit()
        db.refresh(other_product)
        
        response = client.put(
            f"/product/{other_product.id}",
            data={"name": "Hacked"},
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_any_authenticated_user_can_create_order(self, client, auth_headers_user, test_product, test_user):
        response = client.post(
            "/order",
            json={
                "order_items": [{"product_id": test_product.id, "quantity": 1}]
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_201_CREATED
    
    def test_tenant_user_can_also_purchase(self, client, auth_headers_tenant, test_product, tenant_user):
        response = client.post(
            "/order",
            json={
                "order_items": [{"product_id": test_product.id, "quantity": 1}]
            },
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_201_CREATED
    
    def test_unauthenticated_cannot_access_protected_routes(self, client):
        endpoints = [
            ("GET", "/user/me"),
            ("GET", "/order"),
            ("POST", "/order"),
            ("GET", "/favorite"),
            ("POST", "/favorite"),
        ]
        
        for method, endpoint in endpoints:
            if method == "GET":
                response = client.get(endpoint)
            else:
                response = client.post(endpoint, json={})
            assert response.status_code == status.HTTP_403_FORBIDDEN
