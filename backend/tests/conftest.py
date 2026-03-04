import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from shop.database import Base, get_db
from shop.main import app
from shop import models
from unittest.mock import Mock, patch

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()

@pytest.fixture
def mock_keycloak():
    with patch('shop.keycloak_config.keycloak_openid') as mock_openid, \
         patch('shop.keycloak_config.keycloak_admin') as mock_admin, \
         patch('shop.keycloak_config.verify_keycloak_token') as mock_verify:
        
        mock_openid.token.return_value = {'access_token': 'test_token'}
        mock_openid.public_key.return_value = 'test_public_key'
        mock_admin.create_user.return_value = None
        mock_admin.get_users.return_value = [{'id': 'keycloak_123'}]
        mock_verify.return_value = {
            'sub': 'keycloak_123',
            'email': 'test@example.com',
            'name': 'Test User',
            'realm_access': {'roles': ['user']}
        }
        
        yield {
            'openid': mock_openid,
            'admin': mock_admin,
            'verify': mock_verify
        }

@pytest.fixture
def test_user(db):
    user = models.User(
        name="Test User",
        email="test@example.com",
        password="hashed_password",
        keycloak_id="keycloak_123"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@pytest.fixture
def admin_user(db):
    user = models.User(
        name="Admin User",
        email="admin@example.com",
        password="hashed_password",
        keycloak_id="admin_keycloak_123"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@pytest.fixture
def tenant_user(db):
    user = models.User(
        name="Tenant User",
        email="tenant@example.com",
        password="hashed_password",
        keycloak_id="tenant_keycloak_123"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@pytest.fixture
def test_tenant(db, tenant_user):
    tenant = models.Tenant(
        brand_name="Test Brand",
        domain="testbrand",
        user_id=tenant_user.id
    )
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return tenant

@pytest.fixture
def test_category(db):
    category = models.Category(name="Electronics")
    db.add(category)
    db.commit()
    db.refresh(category)
    return category

@pytest.fixture
def test_product(db, test_tenant, test_category):
    product = models.Product(
        name="Test Product",
        description="Test Description",
        price=99.99,
        available_quantity=10,
        category_id=test_category.id,
        tenant_id=test_tenant.id
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@pytest.fixture
def auth_headers_user(mock_keycloak):
    return {"Authorization": "Bearer test_token"}

@pytest.fixture
def auth_headers_admin(mock_keycloak):
    mock_keycloak['verify'].return_value = {
        'sub': 'admin_keycloak_123',
        'email': 'admin@example.com',
        'name': 'Admin User',
        'realm_access': {'roles': ['admin']}
    }
    return {"Authorization": "Bearer admin_token"}

@pytest.fixture
def auth_headers_tenant(mock_keycloak, tenant_user):
    mock_keycloak['verify'].return_value = {
        'sub': 'tenant_keycloak_123',
        'email': 'tenant@example.com',
        'name': 'Tenant User',
        'realm_access': {'roles': ['tenant']}
    }
    return {"Authorization": "Bearer tenant_token"}
