# Principal API 500 Error - FIXED ✅

## 🐛 Problem

`POST /api/admin/principals` was returning 500 error

**Cause:** Field name mismatch between Prisma schema and controller code

---

## 🔧 What Was Fixed

### Backend Changes

**1. Principal Controller** (`/src/controllers/admin/principal.controller.ts`)
- ❌ Was using: `status: 'ACTIVE' | 'INACTIVE'`
- ✅ Now using: `isActive: boolean`
- ✅ Made `email` and `phone` required fields
- ✅ Added all schema fields: `city`, `state`, `postcode`, `description`, `website`
- ✅ Added `name` uniqueness check
- ✅ Added detailed error messages

**Field Mapping:**
```
Schema → Controller
------------------------
isActive (boolean) → status (enum) [FIXED]
email (required)   → email (optional) [FIXED]
phone (required)   → phone (optional) [FIXED]
```

---

### Frontend Changes

**1. TypeScript Interfaces** (`/admin-panel/src/hooks/usePrincipals.ts`)
- ✅ Changed `status: 'ACTIVE' | 'INACTIVE'` to `isActive: boolean`
- ✅ Made `email` and `phone` required (not optional)
- ✅ Added missing fields from schema

**2. API Service** (`/admin-panel/src/services/api.ts`)
- ✅ Updated `createPrincipal` and `updatePrincipal` signatures
- ✅ Changed `status` to `isActive`
- ✅ Made `email` and `phone` required

**3. PrincipalsPage** (`/admin-panel/src/pages/PrincipalsPage.tsx`)
- ✅ Updated form to use `isActive` boolean
- ✅ Marked `email` and `phone` as required fields (*)
- ✅ Updated status display logic
- ✅ Form now shows: Active/Inactive (converted from boolean)

---

## 📋 Current Prisma Schema

```prisma
model Principal {
  id                String          @id @default(cuid())
  name              String          @unique  ← Required & unique
  code              String          @unique  ← Required & unique
  
  // Required fields
  email             String           ← Required (was optional)
  phone             String           ← Required (was optional)
  
  // Optional fields
  description       String?
  contactPerson     String?
  website           String?
  address           String?
  city              String?
  state             MalaysianState?
  postcode          String?
  
  // Status
  isActive          Boolean         @default(true)  ← Boolean (not enum)
  
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt
  
  products          Product[]
}
```

---

## ✅ Required Fields for Creating Principal

**Minimum Required:**
```json
{
  "name": "AIA Malaysia",           // Required, unique
  "code": "AIA",                     // Required, unique
  "email": "contact@aia.com",       // Required
  "phone": "+60123456789"           // Required
}
```

**Full Example:**
```json
{
  "name": "AIA Malaysia",
  "code": "AIA",
  "email": "contact@aia.com",
  "phone": "+60123456789",
  "contactPerson": "John Doe",
  "address": "Menara AIA, Jalan Sultan Ismail",
  "city": "Kuala Lumpur",
  "state": "WP_KUALA_LUMPUR",
  "postcode": "50250",
  "website": "https://aia.com.my",
  "description": "Leading insurance provider",
  "isActive": true
}
```

---

## 🧪 Testing

### Test 1: Create Principal (Minimum)
```bash
POST http://localhost:3000/api/admin/principals
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "AIA Malaysia",
  "code": "AIA",
  "email": "contact@aia.com",
  "phone": "+60123456789"
}
```

**Expected:** `201 Created` ✅

---

### Test 2: Create Principal (Full)
```bash
POST http://localhost:3000/api/admin/principals
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Prudential Malaysia",
  "code": "PRU",
  "email": "info@prudential.com.my",
  "phone": "+60321234567",
  "contactPerson": "Jane Smith",
  "address": "Level 3, Prudential Tower",
  "city": "Kuala Lumpur",
  "state": "WP_KUALA_LUMPUR",
  "postcode": "50088",
  "website": "https://prudential.com.my",
  "description": "Life insurance and financial services",
  "isActive": true
}
```

**Expected:** `201 Created` ✅

---

### Test 3: Missing Required Field
```bash
POST http://localhost:3000/api/admin/principals
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Test Company",
  "code": "TEST"
  // Missing email and phone
}
```

**Expected:** `400 Bad Request`
```json
{
  "success": false,
  "error": {
    "code": "MISSING_FIELDS",
    "message": "Name, code, email, and phone are required"
  }
}
```

---

### Test 4: Duplicate Code
```bash
POST http://localhost:3000/api/admin/principals
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Another Company",
  "code": "AIA",  // Already exists
  "email": "test@example.com",
  "phone": "+60111111111"
}
```

**Expected:** `409 Conflict`
```json
{
  "success": false,
  "error": {
    "code": "CODE_EXISTS",
    "message": "A principal with this code already exists"
  }
}
```

---

## 🎯 Using the UI

**1. Go to Principals Page:**
```
http://localhost:5173/principals
```

**2. Click "+ Add Principal"**

**3. Fill Required Fields:**
- Name * (e.g., "AIA Malaysia")
- Code * (e.g., "AIA") - auto-uppercase
- Email * (e.g., "contact@aia.com")
- Phone * (e.g., "+60123456789")
- Status * (Active/Inactive dropdown)

**4. Optional Fields:**
- Address
- Contact Person

**5. Click "Create Principal"**

**Result:** Principal created! ✅

---

## 🔄 Status Display

**Backend (Database):**
- Stored as: `isActive: true` or `isActive: false` (boolean)

**Frontend (UI):**
- Displayed as: "ACTIVE" or "INACTIVE" (text)
- Badge color: Green (active) or Gray (inactive)

**Form:**
- Dropdown: "Active" or "Inactive"
- Converts to boolean on submit

---

## 📝 Migration Notes

If you have existing principals with old schema:

**Option 1: Manual Update** (if few records)
```sql
-- Update existing records
UPDATE "Principal" SET "isActive" = true WHERE "status" = 'ACTIVE';
UPDATE "Principal" SET "isActive" = false WHERE "status" = 'INACTIVE';
```

**Option 2: Fresh Start** (development only)
```bash
# Drop and recreate database
npx prisma migrate reset
npx prisma migrate dev
npx prisma generate
```

---

## ✨ Summary

### Before:
- ❌ 500 error on create
- ❌ Field name mismatch
- ❌ Optional email/phone
- ❌ Status enum confusion

### After:
- ✅ Works perfectly
- ✅ Correct field names
- ✅ Required email/phone
- ✅ Boolean isActive
- ✅ Full validation
- ✅ Better error messages

---

## 🚀 Ready to Use!

The principal management system is now fully functional!

**Create your first principal:**
1. Login to admin panel
2. Go to `/principals`
3. Click "+ Add Principal"
4. Fill in the form
5. Submit
6. Success! ✅

---

**All backend and frontend code is now aligned with the Prisma schema!** 🎉
