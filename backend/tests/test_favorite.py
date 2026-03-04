import pytest
from fastapi import status

class TestFavorite:
    
    def test_add_product_to_favorites(self, client, auth_headers_user, test_product, test_user):
        response = client.post(
            "/favorite",
            json={"product_id": test_product.id},
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["product_id"] == test_product.id
        assert data["product"]["name"] == test_product.name
    
    def test_add_favorite_duplicate(self, client, auth_headers_user, test_product, test_user):
        client.post(
            "/favorite",
            json={"product_id": test_product.id},
            headers=auth_headers_user
        )
        
        response = client.post(
            "/favorite",
            json={"product_id": test_product.id},
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "already in favorites" in response.json()["detail"]
    
    def test_add_favorite_product_not_found(self, client, auth_headers_user, test_user):
        response = client.post(
            "/favorite",
            json={"product_id": 9999},
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_remove_product_from_favorites(self, client, auth_headers_user, test_product, test_user):
        client.post(
            "/favorite",
            json={"product_id": test_product.id},
            headers=auth_headers_user
        )
        
        response = client.delete(f"/favorite/{test_product.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        assert "removed" in response.json()["message"]
    
    def test_remove_favorite_not_found(self, client, auth_headers_user, test_product, test_user):
        response = client.delete(f"/favorite/{test_product.id}", headers=auth_headers_user)
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_get_my_favorites(self, client, auth_headers_user, test_product, test_user):
        client.post(
            "/favorite",
            json={"product_id": test_product.id},
            headers=auth_headers_user
        )
        
        response = client.get("/favorite", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        assert data[0]["product"]["id"] == test_product.id
    
    def test_get_favorites_empty_list(self, client, auth_headers_user, test_user):
        response = client.get("/favorite", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_favorites_without_auth(self, client):
        response = client.get("/favorite")
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_add_multiple_favorites(self, client, auth_headers_user, test_product, test_category, test_tenant, db, test_user):
        from shop.models import Product
        product2 = Product(
            name="Product 2",
            description="Desc 2",
            price=50.0,
            available_quantity=15,
            category_id=test_category.id,
            tenant_id=test_tenant.id
        )
        db.add(product2)
        db.commit()
        db.refresh(product2)
        
        client.post("/favorite", json={"product_id": test_product.id}, headers=auth_headers_user)
        client.post("/favorite", json={"product_id": product2.id}, headers=auth_headers_user)
        
        response = client.get("/favorite", headers=auth_headers_user)
        data = response.json()
        assert len(data) == 2
    
    def test_mark_unmark_favorite(self, client, auth_headers_user, test_product, test_user):
        client.post("/favorite", json={"product_id": test_product.id}, headers=auth_headers_user)
        
        response = client.get("/favorite", headers=auth_headers_user)
        assert len(response.json()) == 1
        
        client.delete(f"/favorite/{test_product.id}", headers=auth_headers_user)
        
        response = client.get("/favorite", headers=auth_headers_user)
        assert len(response.json()) == 0
