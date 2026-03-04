# E-Commerce Multi-Tenant Platform

A full-stack e-commerce application with multi-tenant architecture, role-based access control, and Keycloak authentication.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Authentication & Authorization](#authentication--authorization)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [User Roles & Permissions](#user-roles--permissions)
- [Workflows](#workflows)
- [Troubleshooting](#troubleshooting)

---

## Overview

This is a comprehensive e-commerce platform that supports multiple brands (tenants) with distinct product catalogs. The system implements role-based access control with three primary roles: **Admin**, **Tenant**, and **User**.

### Key Capabilities

- **Multi-tenancy**: Multiple brands can operate independently on the same platform
- **Secure Authentication**: Keycloak-based OAuth2/OpenID Connect authentication
- **Role-Based Access**: Granular permissions for Admin, Tenant, and User roles
- **Product Management**: Full CRUD operations with image uploads, categories, and search
- **Order Management**: Shopping cart, order creation with stock validation
- **Favorites**: Users can bookmark products for later
- **Soft Deletes**: Data preservation with logical deletion

---

## Features

### 1. User Management
- User signup and login via Keycloak
- Unique username (email) per user
- JWT token-based authentication
- User profile management

### 2. Admin Features
- Add/remove tenants (brands)
- Manage tenant users
- View all users
- Platform-wide oversight

### 3. Tenant Features
- Manage own brand's products (add/update/remove)
- Update product quantities
- View product analytics
- Can also purchase as regular user

### 4. Product Features
- Product categorization
- Filter by category
- Search by name/description
- Image upload support
- Stock management

### 5. Order Features
- Create orders with multiple items
- Stock validation (quantity < available_quantity)
- Automatic stock reduction
- Order history with details
- Total quantity and amount calculation

### 6. Favorite Products (Bonus)
- Mark/unmark products as favorites
- View favorite products list
- Quick access to preferred items

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Admin   │  │  Tenant  │  │   User   │  │   Auth   │   │
│  │Dashboard │  │Dashboard │  │   Pages  │  │  Pages   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│                      Backend (FastAPI)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Routers │→ │Repository│→ │  Models  │→ │ Database │   │
│  │  (API)   │  │  Layer   │  │ (SQLAlch)│  │ (SQLite) │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│       ↕                                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │            Keycloak Integration (OAuth2)             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ OIDC
┌─────────────────────────────────────────────────────────────┐
│                    Keycloak Server                           │
│  - User Management    - Role Management                      │
│  - Token Generation   - Authentication                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.8+ | Programming language |
| FastAPI | Latest | Web framework |
| SQLAlchemy | Latest | ORM |
| SQLite | 3 | Database |
| Keycloak | 23+ | Authentication/Authorization |
| python-keycloak | 3.9.1 | Keycloak Python client |
| Uvicorn | Latest | ASGI server |
| Pytest | Latest | Testing framework |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.0 | UI framework |
| Vite | 7.3.1 | Build tool |
| React Router | 7.13.1 | Routing |
| Axios | 1.13.5 | HTTP client |
| TailwindCSS | 3.4.19 | Styling |
| Heroicons | 2.2.0 | Icons |
| jwt-decode | 4.0.0 | JWT parsing |

---

## Prerequisites

### Required Software
1. **Python 3.8+**
   ```bash
   python --version
   ```

2. **Node.js 18+**
   ```bash
   node --version
   npm --version
   ```

3. **Keycloak Server**
   - Download: https://www.keycloak.org/downloads
   - Version: 23.0.0 or higher

---

## Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd CaseStudy
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # Linux/Mac
# OR
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

### 4. Keycloak Setup

#### Start Keycloak
```bash
# Navigate to Keycloak directory
cd keycloak-23.0.0

# Start server
bin/kc.sh start-dev  # Linux/Mac
# OR
bin\kc.bat start-dev  # Windows
```

#### Configure Keycloak

1. **Access Admin Console**: http://localhost:8080
2. **Login**: admin/admin

3. **Create Realm**:
   - Click "Create Realm"
   - Name: `shop-realm`
   - Click "Create"

4. **Create Client**:
   - Navigate to Clients → Create Client
   - Client ID: `shop-client`
   - Client Protocol: `openid-connect`
   - Click "Next"
   - Enable: Client authentication, Authorization, Standard flow, Direct access grants
   - Valid redirect URIs: `http://localhost:5173/*`
   - Web origins: `http://localhost:5173`
   - Click "Save"
   - Go to "Credentials" tab → Copy Client Secret

5. **Create Roles**:
   - Navigate to Realm Roles → Create Role
   - Create three roles:
     - `admin` - Platform administrators
     - `tenant` - Brand/store owners
     - `user` - Regular customers (default)

6. **Configure Default Role**:
   - Realm Settings → User Registration → Default Roles
   - Add `user` role as default

---

## Configuration

### Backend Configuration

Create/update `backend/.env`:

```env
# Keycloak Configuration
KEYCLOAK_SERVER_URL=http://localhost:8080
KEYCLOAK_REALM=shop-realm
KEYCLOAK_CLIENT_ID=shop-client
KEYCLOAK_CLIENT_SECRET=<your-client-secret>

# Keycloak Admin Credentials
KEYCLOAK_ADMIN_USERNAME=admin
KEYCLOAK_ADMIN_PASSWORD=admin
```

### Frontend Configuration

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=shop-realm
VITE_KEYCLOAK_CLIENT_ID=shop-client
```

---

## Running the Application

### 1. Start Keycloak
```bash
cd keycloak-23.0.0
bin/kc.sh start-dev
```
Access: http://localhost:8080

### 2. Start Backend
```bash
cd backend
source venv/bin/activate
uvicorn shop.main:app --reload
```
Access: http://localhost:8000
API Docs: http://localhost:8000/docs

### 3. Start Frontend
```bash
cd frontend
npm run dev
```
Access: http://localhost:5173

---

## API Documentation

### Authentication Endpoints

#### POST `/signup`
Register new user
```bash
curl -X POST http://localhost:8000/signup \
  -F "email=user@example.com" \
  -F "password=password123" \
  -F "name=John Doe"
```

#### POST `/login`
Authenticate user
```bash
curl -X POST http://localhost:8000/login \
  -F "email=user@example.com" \
  -F "password=password123"
```

#### POST `/logout`
Logout user (requires auth)
```bash
curl -X POST http://localhost:8000/logout \
  -H "Authorization: Bearer <token>"
```

### User Endpoints

#### GET `/user/me`
Get current user info
```bash
curl http://localhost:8000/user/me \
  -H "Authorization: Bearer <token>"
```

#### GET `/user/{id}` (Admin only)
Get user by ID

#### GET `/user/` (Admin only)
Get all users

### Tenant Endpoints

#### POST `/tenant` (Admin only)
Create tenant
```json
{
  "brand_name": "Nike",
  "domain": "nike",
  "user_id": 1
}
```

#### GET `/tenant`
Get all tenants (Admin only)

#### GET `/tenant/{id}`
Get tenant by ID

#### DELETE `/tenant/{id}` (Admin only)
Delete tenant (soft delete)

### Product Endpoints

#### POST `/product/category` (Tenant only)
Create category
```json
{
  "name": "Electronics"
}
```

#### GET `/product/category`
Get all categories

#### POST `/product` (Tenant only)
Create product (multipart/form-data)
```bash
curl -X POST http://localhost:8000/product \
  -H "Authorization: Bearer <token>" \
  -F "name=iPhone 15" \
  -F "description=Latest model" \
  -F "price=999.99" \
  -F "available_quantity=50" \
  -F "category_id=1" \
  -F "image=@/path/to/image.jpg"
```

#### GET `/product`
Get all products (with filters)
```bash
# All products
GET /product

# Filter by category
GET /product?category_id=1

# Search by name
GET /product?search=iPhone

# Combined
GET /product?category_id=1&search=iPhone
```

#### GET `/product/my-products` (Tenant only)
Get tenant's products

#### GET `/product/{id}`
Get product by ID

#### PUT `/product/{id}` (Tenant only)
Update product

#### DELETE `/product/{id}` (Tenant only)
Delete product (soft delete)

### Order Endpoints

#### POST `/order`
Create order
```json
{
  "order_items": [
    {
      "product_id": 1,
      "quantity": 2
    },
    {
      "product_id": 3,
      "quantity": 1
    }
  ]
}
```

#### GET `/order`
Get user's order history

### Favorite Endpoints

#### POST `/favorite`
Add to favorites
```json
{
  "product_id": 1
}
```

#### DELETE `/favorite/{product_id}`
Remove from favorites

#### GET `/favorite`
Get user's favorites

---

## Database Schema

```sql
-- Users Table
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name VARCHAR,
    email VARCHAR UNIQUE,
    password VARCHAR,
    keycloak_id VARCHAR UNIQUE
);

-- Tenants Table
CREATE TABLE tenants (
    id INTEGER PRIMARY KEY,
    brand_name VARCHAR,
    domain VARCHAR UNIQUE,
    user_id INTEGER FOREIGN KEY → users.id,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Categories Table
CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    name VARCHAR UNIQUE
);

-- Products Table
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name VARCHAR,
    description VARCHAR,
    price FLOAT,
    available_quantity INTEGER,
    category_id INTEGER FOREIGN KEY → categories.id,
    tenant_id INTEGER FOREIGN KEY → tenants.id,
    is_deleted BOOLEAN DEFAULT FALSE,
    image_url VARCHAR
);

-- Orders Table
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    user_id INTEGER FOREIGN KEY → users.id,
    total_quantity INTEGER,
    total_amount FLOAT,
    created_at DATETIME
);

-- Order Items Table
CREATE TABLE order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER FOREIGN KEY → orders.id,
    product_id INTEGER FOREIGN KEY → products.id,
    quantity INTEGER,
    price FLOAT
);

-- Favorite Products Table
CREATE TABLE favorite_products (
    id INTEGER PRIMARY KEY,
    user_id INTEGER FOREIGN KEY → users.id,
    product_id INTEGER FOREIGN KEY → products.id,
    created_at DATETIME
);
```

### Entity Relationships

```
User 1──────* Order
User 1──────* FavoriteProduct
User 1──────1 Tenant
Tenant 1────* Product
Category 1──* Product
Product 1───* OrderItem
Product 1───* FavoriteProduct
Order 1─────* OrderItem
```

---

## Authentication & Authorization

### Authentication Flow

1. **User Registration**:
   - User submits credentials to `/signup`
   - Backend creates user in Keycloak
   - Backend stores user in local database
   - Returns JWT access token

2. **User Login**:
   - User submits credentials to `/login`
   - Backend validates with Keycloak
   - Keycloak returns JWT token
   - Frontend stores token in localStorage

3. **API Requests**:
   - Frontend includes token in Authorization header
   - Backend verifies token with Keycloak public key
   - Backend extracts user info and roles
   - Processes request based on permissions

### Token Structure

```json
{
  "sub": "keycloak-user-id",
  "email": "user@example.com",
  "name": "John Doe",
  "realm_access": {
    "roles": ["user", "tenant"]
  },
  "exp": 1234567890
}
```

### Role Hierarchy

```
Admin (Highest)
  ├─ Create/Delete Tenants
  ├─ Manage All Users
  └─ Platform Oversight

Tenant (Medium)
  ├─ Manage Own Products
  ├─ Update Stock
  └─ Can Purchase (as User)

User (Basic)
  ├─ Browse Products
  ├─ Create Orders
  └─ Manage Favorites
```

---

## Testing

### Backend Tests

```bash
cd backend

# Run all tests
pytest

# Run specific test file
pytest tests/test_authentication.py

# Run with coverage
pytest --cov=shop --cov-report=html

# Run verbose
pytest -v

# Stop on first failure
pytest -x
```

### Test Coverage

- **Authentication**: Signup, login, logout, token validation
- **User Management**: CRUD operations, role checks
- **Tenant Management**: Create, read, delete, validations
- **Product Management**: CRUD, filtering, search, image upload
- **Order Management**: Creation, stock validation, history
- **Favorites**: Add, remove, list
- **Roles**: Permission checks for all endpoints
- **Integration**: Complete user workflows

### Test Structure

```
tests/
├── conftest.py              # Fixtures and setup
├── test_authentication.py   # Auth tests (5 tests)
├── test_user.py            # User tests (6 tests)
├── test_tenant.py          # Tenant tests (9 tests)
├── test_product.py         # Product tests (15 tests)
├── test_order.py           # Order tests (10 tests)
├── test_favorite.py        # Favorite tests (10 tests)
├── test_roles.py           # Role tests (12 tests)
└── test_integration.py     # Integration tests (4 tests)
```

**Total: 80+ test cases**

---

## Project Structure

```
CaseStudy/
├── backend/
│   ├── shop/
│   │   ├── routers/
│   │   │   ├── authentication.py    # Auth endpoints
│   │   │   ├── user.py              # User endpoints
│   │   │   ├── tenant.py            # Tenant endpoints
│   │   │   ├── product.py           # Product endpoints
│   │   │   ├── order.py             # Order endpoints
│   │   │   └── favorite.py          # Favorite endpoints
│   │   ├── repositories/
│   │   │   ├── user.py              # User business logic
│   │   │   ├── tenant.py            # Tenant business logic
│   │   │   ├── product.py           # Product business logic
│   │   │   ├── order.py             # Order business logic
│   │   │   └── favorite.py          # Favorite business logic
│   │   ├── models.py                # SQLAlchemy models
│   │   ├── schemas.py               # Pydantic schemas
│   │   ├── database.py              # Database connection
│   │   ├── oauth2.py                # Auth dependencies
│   │   ├── keycloak_config.py       # Keycloak integration
│   │   └── main.py                  # FastAPI app
│   ├── tests/                       # Test suite
│   ├── static/images/               # Uploaded images
│   ├── requirements.txt             # Python dependencies
│   ├── pytest.ini                   # Pytest config
│   └── .env                         # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── authApi.js           # Auth API calls
│   │   │   ├── userApi.js           # User API calls
│   │   │   ├── tenantApi.js         # Tenant API calls
│   │   │   ├── productApi.js        # Product API calls
│   │   │   ├── orderApi.js          # Order API calls
│   │   │   ├── favoriteApi.js       # Favorite API calls
│   │   │   └── axiosInstance.js     # Axios config
│   │   ├── components/
│   │   │   ├── common/              # Reusable components
│   │   │   ├── layout/              # Layout components
│   │   │   ├── product/             # Product components
│   │   │   ├── order/               # Order components
│   │   │   └── cart/                # Cart components
│   │   ├── pages/
│   │   │   ├── admin/               # Admin pages
│   │   │   ├── tenant/              # Tenant pages
│   │   │   ├── user/                # User pages
│   │   │   └── auth/                # Auth pages
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Auth state
│   │   │   ├── CartContext.jsx      # Cart state
│   │   │   └── ToastContext.jsx     # Toast notifications
│   │   ├── hooks/                   # Custom hooks
│   │   ├── utils/                   # Utility functions
│   │   ├── App.jsx                  # Main app component
│   │   └── main.jsx                 # Entry point
│   ├── package.json                 # Node dependencies
│   ├── vite.config.js               # Vite config
│   ├── tailwind.config.js           # Tailwind config
│   └── .env                         # Environment variables
│
└── README.md                        # This file
```

---

## User Roles & Permissions

### Admin Role

**Capabilities**:
- Create tenants (brands)
- Delete tenants
- View all tenants
- View all users
- Assign tenant role to users

**Restrictions**:
- Cannot manage products directly
- Cannot create orders (must have user role)

**Keycloak Setup**:
1. Create user in Keycloak
2. Assign `admin` realm role
3. User can now access admin endpoints

### Tenant Role

**Capabilities**:
- Create products for own brand
- Update own products
- Delete own products
- Manage product stock
- Create categories
- View own product analytics
- Can also purchase as user

**Restrictions**:
- Cannot manage other tenants' products
- Cannot create/delete tenants
- Cannot access admin endpoints
- One user = one tenant

**Keycloak Setup**:
1. Create user in Keycloak
2. Assign `tenant` realm role
3. Admin creates tenant linked to this user

### User Role (Default)

**Capabilities**:
- Browse all products
- Search and filter products
- Create orders
- View order history
- Add/remove favorites
- View product details

**Restrictions**:
- Cannot manage products
- Cannot access tenant dashboard
- Cannot access admin panel

**Keycloak Setup**:
- Automatically assigned on signup
- No additional configuration needed

---

## Workflows

### 1. Admin Creates Tenant

```mermaid
sequenceDiagram
    Admin->>Backend: POST /tenant
    Backend->>Keycloak: Verify admin role
    Backend->>Database: Check user has tenant role
    Backend->>Database: Create tenant
    Backend->>Admin: Return tenant details
```

**Steps**:
1. Admin logs in
2. Navigates to "Manage Tenants"
3. Clicks "Add Tenant"
4. Selects user with tenant role
5. Enters brand name and domain
6. Submits form
7. Tenant created and linked to user

### 2. Tenant Adds Product

```mermaid
sequenceDiagram
    Tenant->>Backend: POST /product
    Backend->>Keycloak: Verify tenant role
    Backend->>Database: Verify tenant ownership
    Backend->>Storage: Save product image
    Backend->>Database: Create product
    Backend->>Tenant: Return product details
```

**Steps**:
1. Tenant logs in
2. Navigates to "Manage Products"
3. Clicks "Add Product"
4. Fills product details (name, price, quantity, category)
5. Uploads product image
6. Submits form
7. Product created under tenant's brand

### 3. User Purchases Product

```mermaid
sequenceDiagram
    User->>Frontend: Add items to cart
    User->>Backend: POST /order
    Backend->>Database: Validate stock availability
    Backend->>Database: Reduce product quantities
    Backend->>Database: Create order and order items
    Backend->>User: Return order confirmation
```

**Steps**:
1. User browses products
2. Adds products to cart
3. Reviews cart items
4. Clicks "Place Order"
5. Backend validates stock
6. Stock reduced atomically
7. Order created with items
8. User sees order confirmation

### 4. User Searches Products

```mermaid
sequenceDiagram
    User->>Frontend: Enter search query
    Frontend->>Backend: GET /product?search=query
    Backend->>Database: Query products by name/description
    Backend->>Frontend: Return matching products
    Frontend->>User: Display results
```

**Steps**:
1. User enters search term
2. Frontend sends request with query parameter
3. Backend searches product names and descriptions
4. Returns matching products
5. User sees filtered results

---

## Troubleshooting

### Keycloak Issues

**Problem**: Cannot connect to Keycloak
```bash
# Check if Keycloak is running
curl http://localhost:8080

# Restart Keycloak
cd keycloak-23.0.0
bin/kc.sh start-dev
```

**Problem**: Invalid client secret
```bash
# Get correct secret from Keycloak
1. Login to Keycloak admin console
2. Navigate to Clients → shop-client → Credentials
3. Copy "Client Secret"
4. Update backend/.env
```

**Problem**: User doesn't have required role
```bash
# Assign role in Keycloak
1. Users → Select user → Role Mapping
2. Assign from available roles: admin, tenant, user
```

### Backend Issues

**Problem**: Module not found
```bash
# Reinstall dependencies
cd backend
pip install -r requirements.txt
```

**Problem**: Database locked
```bash
# Delete and recreate database
rm shop.db
# Restart backend (auto-creates tables)
uvicorn shop.main:app --reload
```

**Problem**: Port 8000 already in use
```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9

# Or use different port
uvicorn shop.main:app --reload --port 8001
```

### Frontend Issues

**Problem**: Cannot connect to backend
```bash
# Check backend is running
curl http://localhost:8000/product/category

# Verify VITE_API_URL in frontend/.env
VITE_API_URL=http://localhost:8000
```

**Problem**: CORS errors
```bash
# Backend already configured for http://localhost:5173
# If using different port, update backend/shop/main.py:
allow_origins=["http://localhost:YOUR_PORT"]
```

**Problem**: Build fails
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Common Errors

**Error**: "User with this email already exists"
- **Solution**: Use different email or delete user from Keycloak

**Error**: "Only tenant users can perform this action"
- **Solution**: Ensure user has tenant role and tenant is created

**Error**: "Insufficient stock"
- **Solution**: Check product available_quantity, reduce order quantity

**Error**: "Invalid authentication credentials"
- **Solution**: Token expired, login again

**Error**: "Product not found or not owned by tenant"
- **Solution**: Tenant can only modify their own products

---

## Performance Considerations

### Database Optimization
- Indexes on: email, domain, keycloak_id
- Soft deletes prevent data loss
- Atomic stock updates prevent race conditions

### Caching Strategies
- Frontend caches user info in context
- Token stored in localStorage
- Product images served statically

### Security Best Practices
- Passwords managed by Keycloak
- JWT tokens with expiration
- Role-based access control
- SQL injection prevention via ORM
- CORS configured properly

---

## Deployment

### Backend Deployment

```bash
# Use production ASGI server
pip install gunicorn

# Run with Gunicorn
gunicorn shop.main:app -w 4 -k uvicorn.workers.UvicornWorker

# Or use Docker
docker build -t ecommerce-backend .
docker run -p 8000:8000 ecommerce-backend
```

### Frontend Deployment

```bash
# Build for production
npm run build

# Serve with nginx or deploy to:
# - Vercel
# - Netlify
# - AWS S3 + CloudFront
```

### Environment Variables (Production)

Update URLs to production domains:
```env
# Backend
KEYCLOAK_SERVER_URL=https://keycloak.yourdomain.com
DATABASE_URL=postgresql://user:pass@host:5432/db

# Frontend
VITE_API_URL=https://api.yourdomain.com
VITE_KEYCLOAK_URL=https://keycloak.yourdomain.com
```

---

## License

This project is for educational purposes.

---

## 👨‍💻 Development Team

For questions or support, contact the development team.

---

## Useful Links

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Keycloak Documentation](https://www.keycloak.org/documentation)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)

---

**Last Updated**: 2024
**Version**: 1.0.0
