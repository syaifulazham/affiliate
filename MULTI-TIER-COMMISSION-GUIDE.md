# Multi-Tier Commission System ✅

## 🎯 Overview

A flexible multi-tier commission system that allows distributing commissions across multiple levels of the member hierarchy when a product is sold.

---

## 📐 Concept

### **Tier Levels Explained**

When a member sells a product, the commission is distributed to:
- **T0 (Tier 0)** - The selling member
- **T1 (Tier 1)** - Their immediate parent/upline
- **T2 (Tier 2)** - 2 levels up (grandparent)
- **T3 (Tier 3)** - 3 levels up (great-grandparent)
- ... up to **T(n-1)** where n is the max tier level

---

## 💡 Example Scenario

### **Product:** Motor Insurance from Takaful  
### **Max Tier Level:** 3  
### **Commission Configuration:**

| Tier | Description | Commission % | On RM 1,000 Sale |
|------|-------------|-------------|------------------|
| T0 | Selling Member (Agent A) | 5% | RM 50 |
| T1 | Immediate Parent (Manager B) | 2% | RM 20 |
| T2 | 2 Levels Up (Director C) | 1% | RM 10 |

**Total Commission:** 8% (RM 80)

### **Member Hierarchy:**
```
Director C (T2)
    ↓ recruits
Manager B (T1)
    ↓ recruits
Agent A (T0) ← Sells the product
```

**When Agent A sells Motor Insurance for RM 1,000:**
- Agent A gets: RM 50 (5%)
- Manager B gets: RM 20 (2%)
- Director C gets: RM 10 (1%)

---

## 🛠️ Configuration

### **1. Access Commission Configuration**

```
1. Login to admin panel: http://localhost:5173/login
2. Navigate to Products page
3. Find the product you want to configure
4. Click "Commission" button
```

### **2. Configure Tiers**

In the Commission Configuration Modal:

**Add Tiers:**
- Click "+ Add Tier" to add a new tier
- Each tier requires:
  - **Tier Level:** 0, 1, 2, 3, etc. (T0 = selling member)
  - **Commission %:** Percentage of transaction amount (0-100%)
  - **Fixed Amount (Optional):** Fixed RM amount instead of percentage

**Remove Tiers:**
- Click the trash icon to remove a tier

**Save Configuration:**
- Review total tiers and total commission percentage
- Click "Save Configuration"

---

## 📊 Database Schema

### **Product Table**
```prisma
model Product {
  id                  String   @id
  name                String
  maxTierLevel        Int      @default(3)  // Max tiers for this product
  commissionEnabled   Boolean  @default(true)
  commissionRates     CommissionRate[]
}
```

### **CommissionRate Table**
```prisma
model CommissionRate {
  id                String   @id
  productId         String
  tierLevel         Int      // 0, 1, 2, 3...
  ratePercentage    Decimal  // e.g., 5.00
  fixedAmount       Decimal? // Optional
  isActive          Boolean  @default(true)
  
  product           Product  @relation(...)
  
  @@unique([productId, tierLevel]) // One rate per tier per product
}
```

---

## 🔌 API Endpoints

### **Get Commission Rates**
```http
GET /api/admin/products/:productId/commission-rates

Response:
{
  "success": true,
  "data": [
    {
      "id": "rate1",
      "productId": "prod123",
      "tierLevel": 0,
      "ratePercentage": "5.00",
      "fixedAmount": null,
      "isActive": true
    },
    {
      "id": "rate2",
      "productId": "prod123",
      "tierLevel": 1,
      "ratePercentage": "2.00",
      "fixedAmount": null,
      "isActive": true
    }
  ]
}
```

### **Create/Update Commission Rates (Bulk)**
```http
PUT /api/admin/products/:productId/commission-rates

Body:
{
  "tiers": [
    { "tierLevel": 0, "ratePercentage": 5.00 },
    { "tierLevel": 1, "ratePercentage": 2.00 },
    { "tierLevel": 2, "ratePercentage": 1.00 }
  ]
}

Response:
{
  "success": true,
  "data": [...],
  "message": "Successfully configured 3 commission tier(s)"
}
```

### **Delete All Commission Rates**
```http
DELETE /api/admin/products/:productId/commission-rates

Response:
{
  "success": true,
  "message": "Deleted 3 commission rate(s)",
  "count": 3
}
```

---

## 🎨 UI Components

### **CommissionConfigModal**

**Location:** `/admin-panel/src/components/CommissionConfigModal.tsx`

**Features:**
- ✅ Visual tier management
- ✅ Tier level selection (0 to maxTierLevel-1)
- ✅ Percentage input with validation (0-100%)
- ✅ Optional fixed amount
- ✅ Add/Remove tiers dynamically
- ✅ Real-time total calculation
- ✅ Tier labels (T0, T1, T2, etc.)
- ✅ Max tier level enforcement
- ✅ Duplicate tier validation

**Props:**
```typescript
interface CommissionConfigModalProps {
  productId: string;
  productName: string;
  maxTierLevel: number;  // Max tiers allowed
  onClose: () => void;
  onSave: () => void;
}
```

---

## 🔄 Commission Calculation Flow

### **When a Product is Sold:**

```typescript
1. Get transaction amount: RM 1,000
2. Get product commission configuration
3. Get member hierarchy (seller + parents)
4. Calculate commissions:

For each tier (T0 to T(n-1)):
  - Find member at that tier level
  - If member exists:
    - Calculate: amount × (tier.ratePercentage / 100)
    - OR use: tier.fixedAmount
    - Create Commission record
  - If no member at tier:
    - Skip (no commission for this tier)

5. Store all commissions in database
6. Update transaction status
```

### **Example Calculation:**

```javascript
// Transaction: RM 1,000 Motor Insurance
// Tiers: T0=5%, T1=2%, T2=1%

Seller (T0):
  Member: Agent A
  Commission: 1000 × 0.05 = RM 50

Parent (T1):
  Member: Manager B
  Commission: 1000 × 0.02 = RM 20

Grandparent (T2):
  Member: Director C
  Commission: 1000 × 0.01 = RM 10

// If Agent A has no grandparent:
// T2 commission is not paid (skipped)
```

---

## 🎯 Use Cases

### **Use Case 1: Life Insurance Product**

**Configuration:**
- Max Tier: 5
- T0 (Seller): 8%
- T1 (Manager): 3%
- T2 (Sr. Manager): 2%
- T3 (Director): 1%
- T4 (Regional Director): 0.5%

**On RM 10,000 premium:**
- Seller: RM 800
- Manager: RM 300
- Sr. Manager: RM 200
- Director: RM 100
- Regional Director: RM 50
- **Total:** RM 1,450 (14.5%)

---

### **Use Case 2: Motor Insurance (Takaful)**

**Configuration:**
- Max Tier: 3
- T0 (Seller): 5%
- T1 (Upline): 2%
- T2 (2nd Upline): 1%

**On RM 2,000 premium:**
- Seller: RM 100
- Upline: RM 40
- 2nd Upline: RM 20
- **Total:** RM 160 (8%)

---

### **Use Case 3: Health Insurance**

**Configuration:**
- Max Tier: 2
- T0 (Seller): 10%
- T1 (Team Leader): 3%

**On RM 5,000 premium:**
- Seller: RM 500
- Team Leader: RM 150
- **Total:** RM 650 (13%)

---

## ✅ Validation Rules

### **Tier Level:**
- ✅ Must be 0 or positive integer
- ✅ Cannot exceed product's `maxTierLevel - 1`
- ✅ Cannot have duplicate tier levels
- ✅ T0 must be the selling member

### **Rate Percentage:**
- ✅ Must be between 0 and 100
- ✅ Can be decimal (e.g., 2.5%)
- ⚠️ Total can exceed 100% (warning shown)

### **Fixed Amount:**
- ✅ Optional
- ✅ Must be positive
- ✅ Used instead of percentage if provided

### **Max Tiers:**
- ✅ Defined per product
- ✅ Default: 3 tiers
- ✅ Range: 1-10 tiers

---

## 🧪 Testing

### **Test 1: Simple 3-Tier Configuration**

```
1. Go to Products page
2. Click "Commission" on any product
3. Configure:
   - T0: 5%
   - T1: 2%
   - T2: 1%
4. Save
5. Verify saved successfully
```

### **Test 2: Adding More Tiers**

```
1. Open commission config
2. Click "+ Add Tier"
3. Set:
   - Tier Level: 3
   - Commission: 0.5%
4. Save
5. Should save T0, T1, T2, T3
```

### **Test 3: Validation**

```
1. Try adding duplicate tier level
2. Should show error: "Duplicate tier levels not allowed"

3. Try setting commission > 100%
4. Should show error: "Commission percentage must be between 0 and 100"

5. Try adding tier beyond maxTierLevel
6. Should show error: "Tier level cannot exceed X"
```

---

## 📱 Frontend Integration

### **ProductsPage Usage:**

```typescript
// Click handler
const handleConfigureCommission = (product: any) => {
  setSelectedProduct(product);
  setShowCommissionModal(true);
};

// Render modal
{showCommissionModal && selectedProduct && (
  <CommissionConfigModal
    productId={selectedProduct.id}
    productName={selectedProduct.name}
    maxTierLevel={selectedProduct.maxTierLevel || 10}
    onClose={() => {
      setShowCommissionModal(false);
      setSelectedProduct(null);
    }}
    onSave={() => {
      fetchProducts(); // Refresh product list
    }}
  />
)}
```

---

## 🎨 UI Screenshots Description

### **Products Table:**
- New "Commission" button for each product
- Clicking opens Commission Configuration Modal

### **Commission Modal:**
- Product name at top
- Info banner explaining tiers
- List of configured tiers with:
  - Tier label (T0, T1, T2...)
  - Tier level input
  - Commission % input
  - Fixed amount input (optional)
  - Delete button
- "+ Add Tier" button
- Summary showing:
  - Total tiers
  - Total commission %
- Save/Cancel buttons

---

## 🔧 Backend Files

```
✅ /src/controllers/admin/commissionRate.controller.ts
   - getCommissionRates()
   - upsertCommissionRates()
   - deleteCommissionRate()
   - deleteAllCommissionRates()

✅ /src/routes/admin.routes.ts
   - GET /products/:productId/commission-rates
   - PUT /products/:productId/commission-rates
   - DELETE /products/:productId/commission-rates
```

---

## 🎨 Frontend Files

```
✅ /admin-panel/src/components/CommissionConfigModal.tsx
   - Modal component for tier management

✅ /admin-panel/src/pages/ProductsPage.tsx
   - Commission button added to each product
   - Modal integration

✅ /admin-panel/src/services/api.ts
   - getCommissionRates()
   - upsertCommissionRates()
   - deleteAllCommissionRates()

✅ /admin-panel/src/styles/AdminPages.css
   - Commission modal styling
   - Tier row styling
   - Form inline styles
```

---

## 💡 Best Practices

### **Configuration:**
1. **Start Simple:** Begin with 2-3 tiers
2. **Review Total:** Ensure total commission % is sustainable
3. **Test First:** Configure on test products first
4. **Document:** Keep notes on commission structure decisions

### **Commission Structure:**
1. **Selling Member (T0):** Should get highest %
2. **Upline Tiers:** Decreasing percentages
3. **Total:** Consider business profitability
4. **Balance:** Motivate both sellers and recruiters

### **Maintenance:**
1. **Regular Review:** Check commission costs vs revenue
2. **Update Carefully:** Changes affect new sales immediately
3. **Communicate:** Inform members about rate changes
4. **Track:** Monitor commission payouts

---

## 🚀 Ready to Use!

**Configure your first multi-tier commission:**

```
1. Go to: http://localhost:5173/products
2. Click "Commission" on any product
3. Set up your tiers:
   - T0: Selling member %
   - T1: Immediate parent %
   - T2: Grandparent %
4. Save configuration
5. Done! ✅
```

**The system will automatically distribute commissions across the configured tiers when products are sold!** 🎉

---

## 📞 Support

**Common Issues:**

**Q: Can I have different tier levels for different products?**  
A: Yes! Each product has its own commission configuration.

**Q: What if a member doesn't have enough parents for all tiers?**  
A: Commission is only paid to existing members. If T2 doesn't exist, that commission is not paid.

**Q: Can I use both percentage and fixed amount?**  
A: Yes, but fixed amount takes priority if specified.

**Q: What's the maximum number of tiers?**  
A: Configurable per product, default max is 10 tiers.

---

**Multi-tier commission system is now fully operational!** 🎊
