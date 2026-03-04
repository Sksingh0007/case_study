import pytest
from fastapi import status
from io import BytesIO

class TestProduct:
    
    def test_create_category_as_tenant(self, client, auth_headers_tenant, test_tenant, tenant_user):
        response = client.post(
            "/product/category",
            json={"name": "Books"},
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["name"] == "Books"
    
    def test_create_category_duplicate(self, client, auth_headers_tenant, test_category, test_tenant, tenant_user):
        response = client.post(
            "/product/category",
            json={"name": "Electronics"},
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
    
    def test_get_all_categories(self, client, test_category):
        response = client.get("/product/category")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
    
    def test_create_product_as_tenant(self, client, auth_headers_tenant, test_category, test_tenant, tenant_user):
        response = client.post(
            "/product",
            data={
                "name": "New Product",
                "description": "Product Description",
                "price": 49.99,
                "available_quantity": 20,
                "category_id": test_category.id
            },
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["name"] == "New Product"
        assert data["price"] == 49.99
    
    def test_create_product_as_non_tenant(self, client, auth_headers_user, test_category):
        response = client.post(
            "/product",
            data={
                "name": "New Product",
                "description": "Product Description",
                "price": 49.99,
                "available_quantity": 20,
                "category_id": test_category.id
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_get_all_products(self, client, test_product):
        response = client.get("/product")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
    
    def test_get_products_by_category(self, client, test_product, test_category):
        response = client.get(f"/product?category_id={test_category.id}")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert all(p["category"]["id"] == test_category.id for p in data)
    
    def test_search_products_by_name(self, client, test_product):
        response = client.get("/product?search=Test")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert len(data) >= 1
        assert "Test" in data[0]["name"]
    
    def test_get_my_products_as_tenant(self, client, auth_headers_tenant, test_product, test_tenant, tenant_user):
        response = client.get("/product/my-products", headers=auth_headers_tenant)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
    
    def test_get_product_by_id(self, client, test_product):
        response = client.get(f"/product/{test_product.id}")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == test_product.id
        assert data["name"] == "Test Product"
    
    def test_get_product_not_found(self, client):
        response = client.get("/product/9999")
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_update_product_as_tenant(self, client, auth_headers_tenant, test_product, test_tenant, tenant_user):
        response = client.put(
            f"/product/{test_product.id}",
            data={
                "name": "Updated Product",
                "price": 79.99
            },
            headers=auth_headers_tenant
        )
        assert response.status_code == status.HTTP_202_ACCEPTED
        data = response.json()
        assert data["name"] == "Updated Product"
        assert data["price"] == 79.99
    
    def test_update_product_as_non_owner(self, client, auth_headers_user, test_product, db):
        from shop.models import User, Tenant
        other_user = User(name="Other", email="other@example.com", password="pass", keycloak_id="other_123")
        db.add(other_user)
        db.commit()
        db.refresh(other_user)
        
        other_tenant = Tenant(brand_name="Other Brand", domain="other", user_id=other_user.id)
        db.add(other_tenant)
        db.commit()
        
        response = client.put(
            f"/product/{test_product.id}",
            data={"name": "Hacked Product"},
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_delete_product_as_tenant(self, client, auth_headers_tenant, test_product, test_tenant, tenant_user):
        response = client.delete(f"/product/{test_product.id}", headers=auth_headers_tenant)
        assert response.status_code == status.HTTP_204_NO_CONTENT
    
    def test_delete_product_as_non_tenant(self, client, auth_headers_user, test_product):
        response = client.delete(f"/product/{test_product.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_403_FORBIDDEN
