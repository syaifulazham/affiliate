# Admin Panel Utilities - Principals & Products

Complete utilities for managing principals and products in the admin panel.

---

## 📚 Table of Contents

1. [Backend API Endpoints](#backend-api-endpoints)
2. [Frontend React Hooks](#frontend-react-hooks)
3. [Usage Examples](#usage-examples)
4. [TypeScript Types](#typescript-types)

---

## 🔧 Backend API Endpoints

### Principal Endpoints

**Base URL:** `http://localhost:3000/api/admin`

#### Get All Principals
```
GET /principals
```
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123",
      "name": "AIA Malaysia",
      "code": "AIA",
      "email": "contact@aia.com",
      "phone": "+60123456789",
      "address": "Kuala Lumpur",
      "contactPerson": "John Doe",
      "status": "ACTIVE",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z",
      "_count": {
        "products": 5
      }
    }
  ]
}
```

#### Get Principal by ID
```
GET /principals/:id
```

#### Create Principal
```
POST /principals
```
**Payload:**
```json
{
  "name": "AIA Malaysia",
  "code": "AIA",
  "email": "contact@aia.com",
  "phone": "+60123456789",
  "address": "Kuala Lumpur",
  "contactPerson": "John Doe",
  "status": "ACTIVE"
}
```

#### Update Principal
```
PUT /principals/:id
```
**Payload:** (all fields optional)
```json
{
  "name": "AIA Malaysia Berhad",
  "status": "INACTIVE"
}
```

#### Delete Principal
```
DELETE /principals/:id
```
**Note:** Cannot delete if principal has associated products.

---

### Product Endpoints

#### Get All Products (with filters)
```
GET /products?principalId=abc123&category=LIFE&status=ACTIVE
```

#### Get Product by ID
```
GET /products/:id
```

#### Create Product
```
POST /products
```
**Payload:**
```json
{
  "principalId": "abc123",
  "name": "Life Insurance Gold",
  "code": "AIA-LIFE-001",
  "category": "LIFE",
  "description": "Comprehensive life insurance coverage",
  "baseCommissionRate": 15.5,
  "minCommissionRate": 12.0,
  "maxCommissionRate": 20.0,
  "status": "ACTIVE"
}
```

#### Update Product
```
PUT /products/:id
```
**Payload:** (all fields optional)
```json
{
  "name": "Life Insurance Platinum",
  "baseCommissionRate": 18.0
}
```

#### Delete Product
```
DELETE /products/:id
```

---

## ⚛️ Frontend React Hooks

### usePrincipals Hook

Custom hook for managing principals in React components.

**Import:**
```typescript
import { usePrincipals } from '../hooks/usePrincipals';
```

**Available Methods:**
- `principals` - Array of all principals
- `loading` - Loading state
- `error` - Error message if any
- `fetchPrincipals()` - Refresh principals list
- `getPrincipalById(id)` - Get single principal
- `createPrincipal(data)` - Create new principal
- `updatePrincipal(id, data)` - Update existing principal
- `deletePrincipal(id)` - Delete principal

---

### useProducts Hook

Custom hook for managing products in React components.

**Import:**
```typescript
import { useProducts } from '../hooks/useProducts';
```

**Available Methods:**
- `products` - Array of all products
- `loading` - Loading state
- `error` - Error message if any
- `filters` - Current filter state
- `fetchProducts(filters?)` - Refresh products list
- `getProductById(id)` - Get single product
- `createProduct(data)` - Create new product
- `updateProduct(id, data)` - Update existing product
- `deleteProduct(id)` - Delete product
- `updateFilters(filters)` - Update filter and refresh list

---

## 📖 Usage Examples

### Example 1: List All Principals

```typescript
import React from 'react';
import { usePrincipals } from '../hooks/usePrincipals';

const PrincipalsList = () => {
  const { principals, loading, error } = usePrincipals();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Principals</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            <th>Status</th>
            <th>Products</th>
          </tr>
        </thead>
        <tbody>
          {principals.map((principal) => (
            <tr key={principal.id}>
              <td>{principal.name}</td>
              <td>{principal.code}</td>
              <td>{principal.status}</td>
              <td>{principal._count?.products || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

---

### Example 2: Create New Principal

```typescript
import React, { useState } from 'react';
import { usePrincipals, PrincipalFormData } from '../hooks/usePrincipals';

const CreatePrincipal = () => {
  const { createPrincipal, loading } = usePrincipals();
  const [formData, setFormData] = useState<PrincipalFormData>({
    name: '',
    code: '',
    email: '',
    phone: '',
    status: 'ACTIVE',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await createPrincipal(formData);
    
    if (result.success) {
      alert('Principal created successfully!');
      // Reset form or redirect
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      <input
        type="text"
        placeholder="Code"
        value={formData.code}
        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Principal'}
      </button>
    </form>
  );
};
```

---

### Example 3: Update Principal

```typescript
import React, { useState, useEffect } from 'react';
import { usePrincipals } from '../hooks/usePrincipals';

const EditPrincipal = ({ principalId }: { principalId: string }) => {
  const { getPrincipalById, updatePrincipal, loading } = usePrincipals();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });

  useEffect(() => {
    const loadPrincipal = async () => {
      const principal = await getPrincipalById(principalId);
      if (principal) {
        setFormData({
          name: principal.name,
          email: principal.email || '',
          status: principal.status,
        });
      }
    };
    loadPrincipal();
  }, [principalId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await updatePrincipal(principalId, formData);
    
    if (result.success) {
      alert('Principal updated successfully!');
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />
      <select
        value={formData.status}
        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
      >
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
      </select>
      <button type="submit" disabled={loading}>
        Update Principal
      </button>
    </form>
  );
};
```

---

### Example 4: List Products with Filters

```typescript
import React from 'react';
import { useProducts } from '../hooks/useProducts';

const ProductsList = () => {
  const { products, loading, error, filters, updateFilters } = useProducts();

  const handleFilterChange = (key: string, value: string) => {
    updateFilters({ ...filters, [key]: value });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Products</h2>
      
      {/* Filters */}
      <div>
        <select onChange={(e) => handleFilterChange('category', e.target.value)}>
          <option value="">All Categories</option>
          <option value="LIFE">Life Insurance</option>
          <option value="MEDICAL">Medical Insurance</option>
          <option value="MOTOR">Motor Insurance</option>
        </select>
        
        <select onChange={(e) => handleFilterChange('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* Products Table */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            <th>Principal</th>
            <th>Category</th>
            <th>Commission Rate</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>{product.code}</td>
              <td>{product.principal?.name}</td>
              <td>{product.category}</td>
              <td>{product.baseCommissionRate}%</td>
              <td>{product.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

---

### Example 5: Create Product

```typescript
import React, { useState } from 'react';
import { useProducts, ProductFormData } from '../hooks/useProducts';
import { usePrincipals } from '../hooks/usePrincipals';

const CreateProduct = () => {
  const { createProduct, loading } = useProducts();
  const { principals } = usePrincipals();
  
  const [formData, setFormData] = useState<ProductFormData>({
    principalId: '',
    name: '',
    code: '',
    category: 'LIFE',
    description: '',
    baseCommissionRate: 15,
    status: 'ACTIVE',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await createProduct(formData);
    
    if (result.success) {
      alert('Product created successfully!');
      // Reset form
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <select
        value={formData.principalId}
        onChange={(e) => setFormData({ ...formData, principalId: e.target.value })}
        required
      >
        <option value="">Select Principal</option>
        {principals.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Product Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />

      <input
        type="text"
        placeholder="Product Code"
        value={formData.code}
        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
        required
      />

      <select
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
      >
        <option value="LIFE">Life Insurance</option>
        <option value="MEDICAL">Medical Insurance</option>
        <option value="MOTOR">Motor Insurance</option>
        <option value="TRAVEL">Travel Insurance</option>
      </select>

      <textarea
        placeholder="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />

      <input
        type="number"
        placeholder="Base Commission Rate (%)"
        value={formData.baseCommissionRate}
        onChange={(e) => setFormData({ ...formData, baseCommissionRate: parseFloat(e.target.value) })}
        min="0"
        max="100"
        step="0.1"
        required
      />

      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Product'}
      </button>
    </form>
  );
};
```

---

### Example 6: Delete with Confirmation

```typescript
import React from 'react';
import { usePrincipals } from '../hooks/usePrincipals';

const PrincipalActions = ({ principalId }: { principalId: string }) => {
  const { deletePrincipal, loading } = usePrincipals();

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this principal?')) {
      const result = await deletePrincipal(principalId);
      
      if (result.success) {
        alert('Principal deleted successfully!');
      } else {
        alert(`Error: ${result.error}`);
      }
    }
  };

  return (
    <button onClick={handleDelete} disabled={loading}>
      {loading ? 'Deleting...' : 'Delete'}
    </button>
  );
};
```

---

## 📦 TypeScript Types

### Principal Type
```typescript
interface Principal {
  id: string;
  name: string;
  code: string;
  email?: string;
  phone?: string;
  address?: string;
  contactPerson?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  _count?: {
    products: number;
  };
}
```

### Product Type
```typescript
interface Product {
  id: string;
  principalId: string;
  name: string;
  code: string;
  category: string;
  description?: string;
  baseCommissionRate: number;
  minCommissionRate: number;
  maxCommissionRate: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  principal?: {
    id: string;
    name: string;
    code: string;
  };
}
```

---

## ✅ Features

### Backend
- ✅ Full CRUD operations for Principals
- ✅ Full CRUD operations for Products
- ✅ JWT authentication required
- ✅ Input validation
- ✅ Unique code enforcement
- ✅ Cascade delete protection
- ✅ Product filtering (by principal, category, status)
- ✅ Error handling with detailed messages

### Frontend
- ✅ React custom hooks
- ✅ TypeScript type definitions
- ✅ Auto-refresh on mutations
- ✅ Loading states
- ✅ Error handling
- ✅ Filter management
- ✅ Easy integration with React components

---

## 🔐 Authentication

All API endpoints require authentication. Include JWT token in request headers:

```typescript
Authorization: Bearer <access_token>
```

The API service automatically handles this via interceptors.

---

## 🚀 Quick Start

### 1. Import the hook
```typescript
import { usePrincipals } from '../hooks/usePrincipals';
// or
import { useProducts } from '../hooks/useProducts';
```

### 2. Use in component
```typescript
const { principals, loading, error, createPrincipal } = usePrincipals();
```

### 3. Call methods
```typescript
const result = await createPrincipal({
  name: 'AIA Malaysia',
  code: 'AIA',
  status: 'ACTIVE'
});
```

---

## 📝 Notes

- Commission rates are in percentage (0-100)
- Codes must be unique across all principals and products
- Principals with products cannot be deleted
- All timestamps are in ISO 8601 format
- Status can be 'ACTIVE' or 'INACTIVE'

---

## 🔧 API Endpoints Summary

### Principals
- `GET    /api/admin/principals` - List all
- `GET    /api/admin/principals/:id` - Get one
- `POST   /api/admin/principals` - Create
- `PUT    /api/admin/principals/:id` - Update
- `DELETE /api/admin/principals/:id` - Delete

### Products
- `GET    /api/admin/products` - List all (with filters)
- `GET    /api/admin/products/:id` - Get one
- `POST   /api/admin/products` - Create
- `PUT    /api/admin/products/:id` - Update
- `DELETE /api/admin/products/:id` - Delete

---

**All utilities are now ready to use!** 🎉
