import pytest
from fastapi import status

class TestOrder:
    
    def test_create_order_success(self, client, auth_headers_user, test_product, test_user):
        response = client.post(
            "/order",
            json={
                "order_items": [
                    {
                        "product_id": test_product.id,
                        "quantity": 2
                    }
                ]
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["total_quantity"] == 2
        assert data["total_amount"] == 2 * test_product.price
        assert len(data["order_items"]) == 1
    
    def test_create_order_multiple_items(self, client, auth_headers_user, test_product, test_category, test_tenant, db, test_user):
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
        
        response = client.post(
            "/order",
            json={
                "order_items": [
                    {"product_id": test_product.id, "quantity": 1},
                    {"product_id": product2.id, "quantity": 3}
                ]
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["total_quantity"] == 4
        assert len(data["order_items"]) == 2
    
    def test_create_order_insufficient_stock(self, client, auth_headers_user, test_product, test_user):
        response = client.post(
            "/order",
            json={
                "order_items": [
                    {
                        "product_id": test_product.id,
                        "quantity": 100
                    }
                ]
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_409_CONFLICT
        assert "insufficient stock" in response.json()["detail"].lower()
    
    def test_create_order_product_not_found(self, client, auth_headers_user, test_user):
        response = client.post(
            "/order",
            json={
                "order_items": [
                    {
                        "product_id": 9999,
                        "quantity": 1
                    }
                ]
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND
    
    def test_create_order_empty_items(self, client, auth_headers_user, test_user):
        response = client.post(
            "/order",
            json={"order_items": []},
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
    
    def test_create_order_reduces_stock(self, client, auth_headers_user, test_product, db, test_user):
        initial_quantity = test_product.available_quantity
        order_quantity = 3
        
        response = client.post(
            "/order",
            json={
                "order_items": [
                    {
                        "product_id": test_product.id,
                        "quantity": order_quantity
                    }
                ]
            },
            headers=auth_headers_user
        )
        assert response.status_code == status.HTTP_201_CREATED
        
        db.refresh(test_product)
        assert test_product.available_quantity == initial_quantity - order_quantity
    
    def test_get_my_orders(self, client, auth_headers_user, test_product, test_user):
        client.post(
            "/order",
            json={
                "order_items": [{"product_id": test_product.id, "quantity": 1}]
            },
            headers=auth_headers_user
        )
        
        response = client.get("/order", headers=auth_headers_user)
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
    
    def test_get_orders_without_auth(self, client):
        response = client.get("/order")
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_order_history_shows_product_details(self, client, auth_headers_user, test_product, test_user):
        client.post(
            "/order",
            json={
                "order_items": [{"product_id": test_product.id, "quantity": 2}]
            },
            headers=auth_headers_user
        )
        
        response = client.get("/order", headers=auth_headers_user)
        data = response.json()
        assert len(data) > 0
        order = data[0]
        assert "order_items" in order
        assert order["order_items"][0]["product_name"] == test_product.name
