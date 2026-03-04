import pytest
from fastapi import status
from unittest.mock import patch

class TestIntegration:
    
    @patch('shop.repositories.tenant.user_has_realm_role')
    def test_complete_ecommerce_flow(self, mock_role, client, mock_keycloak, db):
        """Test complete flow: signup -> create tenant -> add product -> purchase"""
        mock_role.return_value = True
        
        # 1. User signup
        mock_keycloak['admin'].get_users.return_value = [{'id': 'user_kc_123'}]
        response = client.post(
            "/signup",
            data={"email": "buyer@example.com", "password": "pass123", "name": "Buyer"}
        )
        assert response.status_code == status.HTTP_200_OK
        buyer_token = response.json()["access_token"]
        
        # 2. Tenant signup
        mock_keycloak['admin'].get_users.return_value = [{'id': 'tenant_kc_123'}]
        response = client.post(
            "/signup",
            data={"email": "seller@example.com", "password": "pass123", "name": "Seller"}
        )
        assert response.status_code == status.HTTP_200_OK
        
        # 3. Admin creates tenant
        mock_keycloak['verify'].return_value = {
            'sub': 'admin_kc_123',
            'email': 'admin@example.com',
            'realm_access': {'roles': ['admin']}
        }
        
        from shop.models import User
        seller = db.query(User).filter(User.email == "seller@example.com").first()
        
        response = client.post(
            "/tenant",
            json={"brand_name": "Seller Brand", "domain": "sellerbrand", "user_id": seller.id},
            headers={"Authorization": "Bearer admin_token"}
        )
        assert response.status_code == status.HTTP_201_CREATED
        
        # 4. Create category
        mock_keycloak['verify'].return_value = {
            'sub': 'tenant_kc_123',
            'email': 'seller@example.com',
            'realm_access': {'roles': ['tenant']}
        }
        
        response = client.post(
            "/product/category",
            json={"name": "Gadgets"},
            headers={"Authorization": "Bearer seller_token"}
        )
        category_id = response.json()["id"]
        
        # 5. Tenant adds product
        response = client.post(
            "/product",
            data={
                "name": "Smartphone",
                "description": "Latest model",
                "price": 599.99,
                "available_quantity": 50,
                "category_id": category_id
            },
            headers={"Authorization": "Bearer seller_token"}
        )
        assert response.status_code == status.HTTP_201_CREATED
        product_id = response.json()["id"]
        
        # 6. Buyer searches and views product
        response = client.get("/product?search=Smartphone")
        assert response.status_code == status.HTTP_200_OK
        assert len(response.json()) > 0
        
        # 7. Buyer adds to favorites
        mock_keycloak['verify'].return_value = {
            'sub': 'user_kc_123',
            'email': 'buyer@example.com',
            'realm_access': {'roles': ['user']}
        }
        
        response = client.post(
            "/favorite",
            json={"product_id": product_id},
            headers={"Authorization": "Bearer buyer_token"}
        )
        assert response.status_code == status.HTTP_201_CREATED
        
        # 8. Buyer creates order
        response = client.post(
            "/order",
            json={"order_items": [{"product_id": product_id, "quantity": 2}]},
            headers={"Authorization": "Bearer buyer_token"}
        )
        assert response.status_code == status.HTTP_201_CREATED
        order = response.json()
        assert order["total_quantity"] == 2
        assert order["total_amount"] == 2 * 599.99
        
        # 9. Buyer views order history
        response = client.get("/order", headers={"Authorization": "Bearer buyer_token"})
        assert response.status_code == status.HTTP_200_OK
        assert len(response.json()) > 0
    
    def test_product_filtering_and_search(self, client, db, test_tenant, test_category):
        """Test product filtering by category and search"""
        from shop.models import Product
        
        products = [
            Product(name="Laptop", description="Gaming laptop", price=1200, available_quantity=5, category_id=test_category.id, tenant_id=test_tenant.id),
            Product(name="Mouse", description="Wireless mouse", price=25, available_quantity=100, category_id=test_category.id, tenant_id=test_tenant.id),
            Product(name="Keyboard", description="Mechanical keyboard", price=80, available_quantity=50, category_id=test_category.id, tenant_id=test_tenant.id),
        ]
        
        for p in products:
            db.add(p)
        db.commit()
        
        # Search by name
        response = client.get("/product?search=Laptop")
        assert len(response.json()) >= 1
        assert "Laptop" in response.json()[0]["name"]
        
        # Filter by category
        response = client.get(f"/product?category_id={test_category.id}")
        assert len(response.json()) >= 3
    
    def test_order_stock_management(self, client, auth_headers_user, test_product, db, test_user):
        """Test that orders properly reduce stock"""
        initial_stock = test_product.available_quantity
        
        # First order
        client.post(
            "/order",
            json={"order_items": [{"product_id": test_product.id, "quantity": 3}]},
            headers=auth_headers_user
        )
        
        db.refresh(test_product)
        assert test_product.available_quantity == initial_stock - 3
        
        # Second order
        client.post(
            "/order",
            json={"order_items": [{"product_id": test_product.id, "quantity": 2}]},
            headers=auth_headers_user
        )
        
        db.refresh(test_product)
        assert test_product.available_quantity == initial_stock - 5
    
    def test_soft_delete_tenant_and_products(self, client, auth_headers_admin, test_tenant, test_product, db, admin_user):
        """Test that deleting tenant soft-deletes products"""
        product_id = test_product.id
        
        response = client.delete(f"/tenant/{test_tenant.id}", headers=auth_headers_admin)
        assert response.status_code == status.HTTP_204_NO_CONTENT
        
        # Product should not appear in listings
        response = client.get("/product")
        products = response.json()
        assert not any(p["id"] == product_id for p in products)
        
        # But product still exists in DB (soft delete)
        from shop.models import Product
        product = db.query(Product).filter(Product.id == product_id).first()
        assert product is not None
        assert product.is_deleted == True
