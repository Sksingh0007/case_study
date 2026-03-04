# E-Commerce Application Tests

## Test Coverage

This test suite provides comprehensive coverage for all features:

### 1. Authentication Tests (`test_authentication.py`)
- User signup with Keycloak
- User login with token generation
- Duplicate email validation
- Invalid credentials handling
- Logout functionality

### 2. User Management Tests (`test_user.py`)
- Get current user info
- Get user by ID (admin only)
- Get all users (admin only)
- Authorization checks

### 3. Tenant Management Tests (`test_tenant.py`)
- Create tenant (admin only)
- Get all tenants
- Get tenant by ID
- Delete tenant (soft delete)
- Duplicate domain validation
- Tenant role validation

### 4. Product Management Tests (`test_product.py`)
- Create/get categories
- Create product (tenant only)
- Get all products
- Filter products by category
- Search products by name
- Get tenant's own products
- Update product (owner only)
- Delete product (soft delete)
- Authorization checks

### 5. Order Management Tests (`test_order.py`)
- Create order with single/multiple items
- Validate stock availability
- Reduce stock on order creation
- Calculate total quantity and amount
- Get order history
- Handle insufficient stock
- Product not found errors

### 6. Favorite Products Tests (`test_favorite.py`)
- Add product to favorites
- Remove product from favorites
- Get user's favorites
- Duplicate favorite validation
- Mark/unmark functionality

### 7. Role-Based Access Tests (`test_roles.py`)
- Admin permissions (create/delete tenants)
- Tenant permissions (manage products)
- User permissions (purchase products)
- Cross-tenant access prevention
- Unauthenticated access blocking

### 8. Integration Tests (`test_integration.py`)
- Complete e-commerce flow
- Product filtering and search
- Order stock management
- Soft delete cascading

## Running Tests

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Run All Tests
```bash
pytest
```

### Run Specific Test File
```bash
pytest tests/test_authentication.py
pytest tests/test_product.py
```

### Run Specific Test Class
```bash
pytest tests/test_order.py::TestOrder
```

### Run Specific Test
```bash
pytest tests/test_order.py::TestOrder::test_create_order_success
```

### Run with Coverage
```bash
pytest --cov=shop --cov-report=html
```

### Run Only Integration Tests
```bash
pytest tests/test_integration.py
```

### Verbose Output
```bash
pytest -v
```

### Stop on First Failure
```bash
pytest -x
```

## Test Database

Tests use a separate SQLite database (`test.db`) that is created and destroyed for each test function, ensuring test isolation.

## Mocking

Keycloak integration is mocked in tests to avoid external dependencies. The `mock_keycloak` fixture provides:
- Token generation
- User creation
- Token verification
- Role management

## Test Structure

```
tests/
├── __init__.py
├── conftest.py              # Fixtures and test setup
├── test_authentication.py   # Auth tests
├── test_user.py            # User management tests
├── test_tenant.py          # Tenant management tests
├── test_product.py         # Product CRUD tests
├── test_order.py           # Order management tests
├── test_favorite.py        # Favorite products tests
├── test_roles.py           # Role-based access tests
└── test_integration.py     # End-to-end tests
```

## Coverage

The test suite covers:
- ✅ All API endpoints
- ✅ Authentication and authorization
- ✅ Business logic validation
- ✅ Error handling
- ✅ Database operations
- ✅ Role-based access control
- ✅ Stock management
- ✅ Soft deletes
- ✅ Complete user workflows
