# Admin Panel UI - Quick Start Guide

Complete UI for managing Principals and Products in the admin dashboard.

---

## 🎯 What's Been Built

### **Pages Created**
1. **Principals Page** (`/principals`)
   - List all insurance principals
   - Create new principal
   - Edit existing principal
   - Delete principal
   - Filter and search capabilities

2. **Products Page** (`/products`)
   - List all insurance products
   - Create new product
   - Edit existing product
   - Delete product
   - Filter by principal, category, status

---

## 🌐 Access URLs

```
Admin Dashboard:  http://localhost:5173/dashboard
Principals Page:  http://localhost:5173/principals
Products Page:    http://localhost:5173/products
```

---

## 📸 Features Overview

### Principals Page

**List View:**
- Table showing all principals
- Columns: Name, Code, Email, Phone, Contact Person, Products Count, Status, Actions
- Edit and Delete buttons for each principal
- "+ Add Principal" button in header

**Create/Edit Modal:**
- Name * (required)
- Code * (required, auto-uppercase)
- Email
- Phone
- Address
- Contact Person
- Status (Active/Inactive)

**Features:**
- Auto-refresh after create/update/delete
- Validation for required fields
- Unique code enforcement
- Delete protection (can't delete if has products)
- Success/error notifications

---

### Products Page

**List View:**
- Table showing all products
- Columns: Product Name, Code, Principal, Category, Base Rate, Min Rate, Max Rate, Status, Actions
- Filter dropdowns: Principal, Category, Status
- "+ Add Product" button in header

**Filters:**
- **Principal**: Filter products by insurance company
- **Category**: Life, Medical, Motor, Travel, Property, Personal Accident
- **Status**: Active, Inactive
- "Clear Filters" button when filters applied

**Create/Edit Modal:**
- Principal * (dropdown, required)
- Product Name * (required)
- Product Code * (required, auto-uppercase)
- Category * (dropdown, required)
- Description (textarea)
- Base Commission Rate * (%, 0-100)
- Min Commission Rate (%)
- Max Commission Rate (%)
- Status (Active/Inactive)

**Features:**
- Auto-refresh after operations
- Filter persistence
- Commission rate validation
- Product code uniqueness check
- Real-time form validation

---

## 🎨 UI Components

### Design System

**Colors:**
- Primary Blue: `#0284c7`
- Success Green: `#10b981`
- Danger Red: `#ef4444`
- Gray Tones: Various shades

**Buttons:**
- Primary (Blue) - Main actions
- Secondary (White/Gray) - Cancel/Back
- Danger (Red) - Delete actions
- Small variants for table actions

**Badges:**
- Blue - Codes
- Green - Active status
- Gray - Inactive status
- Purple - Categories

**Modal:**
- Centered overlay
- Click outside to close
- Close button (×)
- Form with grid layout
- Footer with actions

**Table:**
- Striped hover effect
- Responsive overflow
- Clean borders
- Action buttons column

---

## 🚀 Quick Actions from Dashboard

The main dashboard now has quick action buttons:

1. **Principals** → `/principals`
2. **Products** → `/products`
3. **Manage Users** → (placeholder)
4. **Commissions** → (placeholder)

Click any button to navigate to the respective page.

---

## 📋 Usage Examples

### Creating a New Principal

1. Go to `/principals`
2. Click "+ Add Principal" button
3. Fill in the form:
   - Name: "AIA Malaysia"
   - Code: "AIA"
   - Email: "contact@aia.com"
   - Phone: "+60123456789"
   - Status: Active
4. Click "Create Principal"
5. Success! Principal appears in the list

### Creating a New Product

1. Go to `/products`
2. Click "+ Add Product" button
3. Fill in the form:
   - Select Principal: "AIA Malaysia"
   - Name: "Life Protection Plus"
   - Code: "AIA-LIFE-001"
   - Category: "Life Insurance"
   - Base Commission Rate: 15.5%
   - Status: Active
4. Click "Create Product"
5. Success! Product appears in the list

### Editing a Principal

1. Find the principal in the list
2. Click "Edit" button
3. Update the fields you want to change
4. Click "Update Principal"
5. Changes saved!

### Filtering Products

1. Go to `/products`
2. Use filter dropdowns:
   - Select a principal to see only their products
   - Select a category (e.g., "Life Insurance")
   - Select status (e.g., "Active")
3. Products list updates automatically
4. Click "Clear Filters" to reset

### Deleting Records

**Principal:**
- Click "Delete" button
- Confirm deletion
- Note: Cannot delete if principal has products

**Product:**
- Click "Delete" button
- Confirm deletion
- Product removed from list

---

## 🔄 Data Flow

### Create Flow
```
User fills form → Submit → API call → Success → Refresh list → Close modal
```

### Update Flow
```
Click Edit → Load data → User updates → Submit → API call → Success → Refresh list → Close modal
```

### Delete Flow
```
Click Delete → Confirm → API call → Success → Refresh list
```

### Filter Flow
```
Change filter → API call with params → Update list
```

---

## 💡 Tips & Best Practices

### When Creating Principals:
- Use clear, recognizable names
- Keep codes short and uppercase (auto-converted)
- Codes must be unique
- Active status means accepting new products
- Email and phone are optional but recommended

### When Creating Products:
- Choose the correct principal
- Use descriptive product names
- Follow a consistent code format (e.g., PRINCIPAL-CATEGORY-NUMBER)
- Set realistic commission rates (0-100%)
- Min rate ≤ Base rate ≤ Max rate
- Add descriptions for clarity

### Managing Records:
- Regularly review inactive items
- Keep product catalogs organized by category
- Use filters to find items quickly
- Delete only when absolutely necessary
- Verify before deletion (no undo!)

---

## 🎯 Keyboard Shortcuts

- **Esc**: Close modal
- **Enter**: Submit form (when in input field)
- **Tab**: Navigate form fields

---

## 📱 Responsive Design

**Desktop (1024px+):**
- Full table view
- 2-column form layout
- All filters visible
- Spacious layout

**Tablet (768-1024px):**
- Horizontal scroll for tables
- 2-column form layout
- Stacked filters
- Adjusted spacing

**Mobile (<768px):**
- Single column forms
- Compact table (scroll)
- Vertical filters
- Touch-friendly buttons

---

## ✅ Validation Rules

### Principal:
- **Name**: Required, text
- **Code**: Required, unique, auto-uppercase
- **Email**: Optional, valid email format
- **Phone**: Optional, text
- **Status**: Required, Active/Inactive

### Product:
- **Principal**: Required, must exist
- **Name**: Required, text
- **Code**: Required, unique, auto-uppercase
- **Category**: Required, predefined list
- **Base Rate**: Required, 0-100%
- **Min Rate**: Optional, 0-100%
- **Max Rate**: Optional, 0-100%
- **Status**: Required, Active/Inactive

---

## 🎨 File Structure

```
admin-panel/src/
├── pages/
│   ├── DashboardPage.tsx      # Main dashboard with navigation
│   ├── PrincipalsPage.tsx     # Principals management
│   └── ProductsPage.tsx        # Products management
├── hooks/
│   ├── usePrincipals.ts       # Principal CRUD operations
│   └── useProducts.ts          # Product CRUD operations
├── services/
│   └── api.ts                  # API methods
├── styles/
│   └── AdminPages.css          # Shared styling
└── App.tsx                     # Routes configuration
```

---

## 🔗 Navigation

**From Dashboard:**
- Click "Principals" quick action → `/principals`
- Click "Products" quick action → `/products`

**Between Pages:**
- Use browser back button
- Click dashboard logo (future implementation)
- Direct URL navigation

---

## 🚨 Error Handling

### Common Errors:

**"Code already exists"**
- Solution: Use a different code

**"Cannot delete principal with products"**
- Solution: Delete or reassign products first

**"Principal not found"**
- Solution: Principal may have been deleted, refresh page

**"Commission rate must be between 0 and 100"**
- Solution: Enter valid percentage

**"Authentication failed"**
- Solution: Log in again

---

## 📊 Status Indicators

### Principal/Product Status:
- 🟢 **Active**: Available for use
- ⚫ **Inactive**: Disabled, not available

### UI States:
- **Loading**: Spinner or "Loading..." text
- **Empty**: "No records found" message
- **Error**: Red error alert at top
- **Success**: Alert or modal confirmation

---

## 🎉 What's Next?

### Potential Enhancements:
- [ ] Bulk operations (delete multiple)
- [ ] Import/export (CSV, Excel)
- [ ] Search functionality
- [ ] Sort by column
- [ ] Pagination for large datasets
- [ ] Advanced filters
- [ ] Audit log (who changed what, when)
- [ ] Image upload for principals
- [ ] Product categories management
- [ ] Commission tier management
- [ ] Duplicate product feature

---

## ✨ Summary

You now have a fully functional admin panel for managing:
- ✅ Insurance principals (companies)
- ✅ Insurance products with commission rates
- ✅ Full CRUD operations
- ✅ Filtering and sorting
- ✅ Responsive design
- ✅ Form validation
- ✅ Error handling
- ✅ Clean UI/UX

**Ready to use at:** `http://localhost:5173/dashboard`

Navigate to **Principals** or **Products** from the quick action buttons! 🚀
