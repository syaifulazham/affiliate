# STAFF Role Implementation 👷

## ✅ What's Implemented

Added **STAFF** role to the system for order processing and operational tasks.

---

## 🎯 Role Purpose

**STAFF** role is designed for employees who:
- ✅ Process customer orders
- ✅ Handle order fulfillment
- ✅ Manage order operations
- ✅ Limited access (Orders only)

---

## 📋 Role Hierarchy

| Role | Access Level | Purpose |
|------|-------------|---------|
| 🔴 **SUPER_ADMIN** | Full platform control | System administration |
| 🔵 **AGENCY_ADMIN** | Agency management | Manage principals, products, affiliates |
| 🟢 **STAFF** | Orders only | Process and fulfill orders |
| ⚪ **VIEWER** | Read-only | View reports and analytics |
| 👥 **AFFILIATE_MEMBER** | Affiliate portal | Promote products, earn commissions |

---

## 🎨 Visual Identity

### **Badge Color:**
- 🟢 **Green gradient** (#059669 → #10b981)
- Represents operational/processing role

### **Label:**
- "Staff (Order Processing)"

---

## 📁 Files Modified

### **1. Database Schema**
- ✅ `prisma/schema.prisma` - Added STAFF to UserRole enum

### **2. Backend**
- ✅ `src/controllers/admin/users.controller.ts`
  - Added STAFF to role validation
  - Added STAFF to admin users filter

### **3. Frontend**
- ✅ `admin-panel/src/pages/UsersPage.tsx`
  - Added STAFF to role dropdown
  - Added STAFF to filter options
  - Added STAFF badge mapping
- ✅ `admin-panel/src/styles/AdminPages.css`
  - Added `.role-staff` CSS class

---

## 🚀 How to Create STAFF User

### **Via API:**
```bash
POST http://localhost:3000/api/admin/users
```

**Payload:**
```json
{
    "email": "staff@example.com",
    "phone": "0191231234",
    "password": "StaffPass123!",
    "role": "STAFF",
    "firstName": "John",
    "lastName": "Doe",
    "identificationNo": "900101-14-1234",
    "address1": "123 Jalan Example",
    "city": "Kuala Lumpur",
    "state": "WP_KUALA_LUMPUR",
    "postcode": "50000"
}
```

### **Via Admin Panel:**
1. Navigate to `http://localhost:5173/users`
2. Click "**+ Create User**"
3. Select Role: **Staff (Order Processing)**
4. Fill in user details
5. Submit

---

## 🔒 Access Control (To Be Implemented)

The STAFF role should have **restricted access** to:

### **✅ Allowed:**
- `/orders` - View and process orders
- `/orders/:id` - Order details
- `/orders/:id/fulfill` - Mark orders as fulfilled
- `/orders/:id/update-status` - Update order status

### **❌ Restricted:**
- `/dashboard` - Dashboard (admin only)
- `/principals` - Principals management
- `/products` - Products management
- `/members` - Members management
- `/users` - Users management
- `/commissions` - Commission configuration
- `/settings` - System settings

---

## 🛡️ Middleware Implementation (Recommendation)

Create role-based access control middleware:

```typescript
// middleware/roleCheck.middleware.ts
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    
    if (!user || !allowedRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to access this resource'
        }
      });
    }
    
    next();
  };
};

// Usage in routes:
router.get('/orders', 
  requireAdmin, 
  requireRole(['SUPER_ADMIN', 'AGENCY_ADMIN', 'STAFF']),
  ordersController.getOrders
);
```

---

## 🎯 Frontend Access Control (Recommendation)

### **Update AdminLayout.tsx:**
```typescript
const menuItems = [
  { 
    path: '/dashboard', 
    icon: LayoutDashboard, 
    label: 'Dashboard',
    roles: ['SUPER_ADMIN', 'AGENCY_ADMIN', 'VIEWER']
  },
  { 
    path: '/orders', 
    icon: ShoppingCart, 
    label: 'Orders',
    roles: ['SUPER_ADMIN', 'AGENCY_ADMIN', 'STAFF']
  },
  { 
    path: '/principals', 
    icon: Building2, 
    label: 'Principals',
    roles: ['SUPER_ADMIN', 'AGENCY_ADMIN']
  },
  // ... filter by user role
];

// Filter menu based on user role
const filteredMenu = menuItems.filter(item => 
  item.roles.includes(userRole)
);
```

---

## 📊 Example Use Cases

### **Scenario 1: Order Processing**
1. Customer places order via affiliate link
2. Order appears in `/orders` page
3. STAFF user reviews order details
4. STAFF user processes payment verification
5. STAFF user marks order as "Fulfilled"
6. Commission is released to affiliate

### **Scenario 2: Order Status Update**
1. STAFF user views pending orders
2. Clicks on order to see details
3. Updates status: Pending → Processing → Shipped → Delivered
4. Customer receives notification
5. Affiliate sees commission status update

### **Scenario 3: Order Issue Resolution**
1. STAFF user identifies problematic order
2. Adds internal notes to order
3. Updates status to "On Hold"
4. Escalates to supervisor if needed
5. Resolves issue and completes order

---

## 🔄 Database Update Status

✅ **Schema Updated** - STAFF added to UserRole enum
✅ **Prisma Generated** - Prisma Client regenerated
✅ **Database Synced** - Changes pushed to MySQL

---

## 📝 Next Steps

### **1. Create Orders Module**
- Create `Order` model in Prisma schema
- Build orders controller
- Create orders API endpoints
- Design orders frontend page

### **2. Implement Access Control**
- Create role-based middleware
- Protect routes by role
- Filter menu items by role
- Hide unauthorized sections

### **3. Orders Features**
- Order listing with filters
- Order details view
- Status update functionality
- Order fulfillment workflow
- Order history and tracking

### **4. Notifications**
- Email notifications for new orders
- Status update notifications
- Staff assignment notifications

---

## ✨ Summary

**STAFF role successfully added!**

You can now:
- ✅ Create STAFF users via API or Admin Panel
- ✅ Filter users by STAFF role
- ✅ See STAFF badge (green) in users list
- ✅ Assign order processing responsibilities

**Next:** Create the Orders module for STAFF users to work with.

**Test payload:**
```json
{
    "email": "jamil.sulaiman@example.com",
    "phone": "0191231234",
    "password": "@dmin@#!",
    "role": "STAFF",
    "firstName": "Jamil",
    "lastName": "Sulaiman",
    "identificationNo": "770717105155",
    "address1": "",
    "city": "Kuala Lumpur",
    "state": "WP_KUALA_LUMPUR",
    "postcode": "50000"
}
```

This should work perfectly now! 🎉
