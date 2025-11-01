# Product-Based Commission System
## Flexible Per-Product Commission Configuration

---

## Overview

The commission system is now **product-based**, meaning each product can have its own unique commission structure including:
- **Different number of tiers** (1-10 levels per product)
- **Different commission rates** per tier
- **Independent configuration** from other products

---

## Schema Design

### **Product Model** (with Commission Fields)

```prisma
model Product {
  id                  String   @id @default(cuid())
  principalId         String
  name                String
  code                String   @unique
  
  // Product details...
  
  // Commission Configuration (Product-specific)
  commissionEnabled   Boolean  @default(true)
  maxTierLevel        Int      @default(3)  // 1-10 tiers for THIS product
  
  // Relationships
  commissionRates     CommissionRate[]  // This product's commission rates
}
```

**Key Fields:**
- `commissionEnabled` - Enable/disable commissions for this product
- `maxTierLevel` - Number of tiers (1-10) for this specific product

### **CommissionRate Model** (Product-Specific)

```prisma
model CommissionRate {
  id                    String   @id @default(cuid())
  productId             String   // Directly linked to product
  
  tierLevel             Int      // 1, 2, 3, 4, 5, etc.
  ratePercentage        Decimal  @db.Decimal(5, 2)
  fixedAmount           Decimal? @db.Decimal(10, 2)
  
  // Optional conditions
  minTransactionAmount  Decimal? @db.Decimal(10, 2)
  maxTransactionAmount  Decimal? @db.Decimal(10, 2)
  
  // Validity period
  effectiveFrom         DateTime @default(now())
  effectiveTo           DateTime?
  isActive              Boolean  @default(true)
  
  product               Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  
  @@unique([productId, tierLevel]) // One rate per tier per product
}
```

**No More CommissionStructure!** 
- ❌ Removed the intermediate `CommissionStructure` model
- ✅ Rates are directly linked to products
- ✅ Simpler, more flexible design

---

## Real-World Examples

### **Example 1: Life Insurance (3 Tiers)**

```typescript
// Create product with 3-tier commission
const lifeProduct = await prisma.product.create({
  data: {
    principalId: principal.id,
    name: "Life Protection Plus",
    code: "LIFE-001",
    category: "LIFE_INSURANCE",
    basePrice: new Decimal("200.00"),
    
    // Commission config
    commissionEnabled: true,
    maxTierLevel: 3,  // 3 tiers
    
    // Create commission rates
    commissionRates: {
      create: [
        { tierLevel: 1, ratePercentage: new Decimal("5.00") },  // 5%
        { tierLevel: 2, ratePercentage: new Decimal("2.00") },  // 2%
        { tierLevel: 3, ratePercentage: new Decimal("1.00") }   // 1%
      ]
    }
  }
});
```

**Commission Breakdown:**
| Tier | Level | Rate | On RM1,000 Sale |
|------|-------|------|-----------------|
| 1 | Direct | 5% | RM50 |
| 2 | Level 2 | 2% | RM20 |
| 3 | Level 3 | 1% | RM10 |
| **Total** | | **8%** | **RM80** |

---

### **Example 2: Medical Insurance (4 Tiers)**

```typescript
// Create product with 4-tier commission
const medicalProduct = await prisma.product.create({
  data: {
    principalId: principal.id,
    name: "Medical Shield Premium",
    code: "MEDICAL-001",
    category: "MEDICAL_INSURANCE",
    basePrice: new Decimal("150.00"),
    
    // Commission config - different from Life!
    commissionEnabled: true,
    maxTierLevel: 4,  // 4 tiers (more than Life)
    
    // Create commission rates
    commissionRates: {
      create: [
        { tierLevel: 1, ratePercentage: new Decimal("6.00") },  // 6%
        { tierLevel: 2, ratePercentage: new Decimal("3.00") },  // 3%
        { tierLevel: 3, ratePercentage: new Decimal("2.00") },  // 2%
        { tierLevel: 4, ratePercentage: new Decimal("1.00") }   // 1%
      ]
    }
  }
});
```

**Commission Breakdown:**
| Tier | Level | Rate | On RM1,000 Sale |
|------|-------|------|-----------------|
| 1 | Direct | 6% | RM60 |
| 2 | Level 2 | 3% | RM30 |
| 3 | Level 3 | 2% | RM20 |
| 4 | Level 4 | 1% | RM10 |
| **Total** | | **12%** | **RM120** |

---

### **Example 3: Motor Insurance (2 Tiers)**

```typescript
// Simple 2-tier structure
const motorProduct = await prisma.product.create({
  data: {
    principalId: principal.id,
    name: "Motor Takaful",
    code: "MOTOR-001",
    category: "MOTOR_INSURANCE",
    basePrice: new Decimal("800.00"),
    
    // Commission config
    commissionEnabled: true,
    maxTierLevel: 2,  // Only 2 tiers
    
    commissionRates: {
      create: [
        { tierLevel: 1, ratePercentage: new Decimal("8.00") },  // 8%
        { tierLevel: 2, ratePercentage: new Decimal("4.00") }   // 4%
      ]
    }
  }
});
```

**Commission Breakdown:**
| Tier | Level | Rate | On RM1,000 Sale |
|------|-------|------|-----------------|
| 1 | Direct | 8% | RM80 |
| 2 | Level 2 | 4% | RM40 |
| **Total** | | **12%** | **RM120** |

---

### **Example 4: Premium Product (7 Tiers!)**

```typescript
// Aggressive multi-tier for high-value product
const premiumProduct = await prisma.product.create({
  data: {
    principalId: principal.id,
    name: "Elite Wealth Protection",
    code: "ELITE-001",
    category: "INVESTMENT_LINKED",
    basePrice: new Decimal("5000.00"),
    
    // Commission config - maximum tiers
    commissionEnabled: true,
    maxTierLevel: 7,  // 7 deep tiers!
    
    commissionRates: {
      create: [
        { tierLevel: 1, ratePercentage: new Decimal("10.00") },
        { tierLevel: 2, ratePercentage: new Decimal("7.00") },
        { tierLevel: 3, ratePercentage: new Decimal("5.00") },
        { tierLevel: 4, ratePercentage: new Decimal("3.00") },
        { tierLevel: 5, ratePercentage: new Decimal("2.00") },
        { tierLevel: 6, ratePercentage: new Decimal("1.00") },
        { tierLevel: 7, ratePercentage: new Decimal("0.50") }
      ]
    }
  }
});
```

**Commission Breakdown:**
| Tier | Level | Rate | On RM10,000 Sale |
|------|-------|------|------------------|
| 1 | Direct | 10% | RM1,000 |
| 2 | Level 2 | 7% | RM700 |
| 3 | Level 3 | 5% | RM500 |
| 4 | Level 4 | 3% | RM300 |
| 5 | Level 5 | 2% | RM200 |
| 6 | Level 6 | 1% | RM100 |
| 7 | Level 7 | 0.5% | RM50 |
| **Total** | | **28.5%** | **RM2,850** |

---

## Benefits of Product-Based Commissions

### ✅ **Maximum Flexibility**
- Each product has its own tier structure
- Life insurance: 3 tiers
- Medical insurance: 4 tiers  
- Motor insurance: 2 tiers
- Premium products: 7+ tiers

### ✅ **Simple Management**
```typescript
// Get all commission rates for a product
const rates = await prisma.commissionRate.findMany({
  where: { productId: product.id },
  orderBy: { tierLevel: 'asc' }
});
```

### ✅ **Easy Updates**
```typescript
// Update tier 1 rate for a specific product
await prisma.commissionRate.update({
  where: {
    productId_tierLevel: {
      productId: product.id,
      tierLevel: 1
    }
  },
  data: {
    ratePercentage: new Decimal("6.00")  // Increase from 5% to 6%
  }
});
```

### ✅ **Product-Specific Rules**
```typescript
// Add minimum transaction requirement for high rates
await prisma.commissionRate.create({
  data: {
    productId: product.id,
    tierLevel: 1,
    ratePercentage: new Decimal("10.00"),
    minTransactionAmount: new Decimal("5000.00")  // Only for >RM5000
  }
});
```

---

## Query Patterns

### **Get Product with Commission Rates**

```typescript
const product = await prisma.product.findUnique({
  where: { id: productId },
  include: {
    commissionRates: {
      where: { isActive: true },
      orderBy: { tierLevel: 'asc' }
    }
  }
});

console.log(`${product.name} has ${product.maxTierLevel} tiers`);
product.commissionRates.forEach(rate => {
  console.log(`Tier ${rate.tierLevel}: ${rate.ratePercentage}%`);
});
```

### **Get All Products with Different Commission Structures**

```typescript
const products = await prisma.product.findMany({
  where: { commissionEnabled: true },
  include: {
    _count: {
      select: { commissionRates: true }
    },
    commissionRates: {
      where: { isActive: true },
      orderBy: { tierLevel: 'asc' }
    }
  }
});

products.forEach(product => {
  console.log(`${product.name}: ${product.maxTierLevel} tiers configured`);
});
```

### **Compare Commission Structures**

```typescript
// Find products by tier count
const threeTierProducts = await prisma.product.findMany({
  where: { maxTierLevel: 3 }
});

const fourTierProducts = await prisma.product.findMany({
  where: { maxTierLevel: 4 }
});

console.log(`3-tier products: ${threeTierProducts.length}`);
console.log(`4-tier products: ${fourTierProducts.length}`);
```

---

## Commission Calculation Logic

```typescript
async function calculateProductCommissions(
  transactionId: string,
  buyerId: string,
  productId: string
) {
  // Get product with its commission config
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      commissionRates: {
        where: { isActive: true },
        orderBy: { tierLevel: 'asc' }
      }
    }
  });

  if (!product.commissionEnabled) {
    return []; // No commissions for this product
  }

  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId }
  });

  // Get buyer's upline (referral hierarchy)
  const upline = await getUserUpline(buyerId, product.maxTierLevel);

  const commissions = [];

  // Calculate commission for each tier
  for (let tier = 1; tier <= Math.min(upline.length, product.maxTierLevel); tier++) {
    const rateConfig = product.commissionRates.find(r => r.tierLevel === tier);
    
    if (!rateConfig) continue;

    // Check transaction amount conditions
    if (rateConfig.minTransactionAmount && 
        transaction.amount.lt(rateConfig.minTransactionAmount)) {
      continue;
    }

    if (rateConfig.maxTransactionAmount && 
        transaction.amount.gt(rateConfig.maxTransactionAmount)) {
      continue;
    }

    const uplineUser = upline[tier - 1];
    
    let commissionAmount: Decimal;
    
    if (rateConfig.ratePercentage) {
      commissionAmount = transaction.amount
        .mul(rateConfig.ratePercentage)
        .div(100);
    } else if (rateConfig.fixedAmount) {
      commissionAmount = rateConfig.fixedAmount;
    } else {
      continue;
    }

    commissions.push({
      transactionId: transaction.id,
      userId: uplineUser.id,
      tierLevel: tier,
      rate: rateConfig.ratePercentage || new Decimal("0"),
      baseAmount: transaction.amount,
      commissionAmount: commissionAmount,
      status: "PENDING"
    });
  }

  await prisma.commission.createMany({ data: commissions });

  return commissions;
}
```

---

## Management Examples

### **Add New Tier to Existing Product**

```typescript
// Extend Life product from 3 to 4 tiers
await prisma.product.update({
  where: { id: lifeProductId },
  data: { maxTierLevel: 4 }
});

// Add tier 4 rate
await prisma.commissionRate.create({
  data: {
    productId: lifeProductId,
    tierLevel: 4,
    ratePercentage: new Decimal("0.50")
  }
});
```

### **Disable Commissions for a Product**

```typescript
// Temporarily disable
await prisma.product.update({
  where: { id: productId },
  data: { commissionEnabled: false }
});

// Or deactivate all rates
await prisma.commissionRate.updateMany({
  where: { productId: productId },
  data: { isActive: false }
});
```

### **Update All Rates for a Product**

```typescript
// Increase all rates by 1%
const rates = await prisma.commissionRate.findMany({
  where: { productId: productId }
});

for (const rate of rates) {
  await prisma.commissionRate.update({
    where: { id: rate.id },
    data: {
      ratePercentage: rate.ratePercentage.plus(1)
    }
  });
}
```

---

## Migration from Old Structure

If you had the old `CommissionStructure` model, the data has been restructured:

**Old Structure:**
```
Principal → CommissionStructure → CommissionRate → Product
```

**New Structure:**
```
Product → CommissionRate
```

**Benefits:**
- ✅ Simpler relationships
- ✅ Direct product configuration
- ✅ No intermediate structure needed
- ✅ Easier to understand and manage

---

## Summary

### **Key Features**

✅ **Product-Specific:** Each product has its own commission config  
✅ **Flexible Tiers:** 1-10 tiers per product  
✅ **Independent Rates:** Different rates for different products  
✅ **Simple Schema:** Direct product-to-rate relationship  
✅ **Easy Management:** Update rates without affecting other products  
✅ **Scalable:** Add new products with any tier structure  

### **Example Comparison**

| Product | Tiers | Tier 1 | Tier 2 | Tier 3 | Tier 4 | Total |
|---------|-------|--------|--------|--------|--------|-------|
| Life Insurance | 3 | 5% | 2% | 1% | - | 8% |
| Medical Insurance | 4 | 6% | 3% | 2% | 1% | 12% |
| Motor Insurance | 2 | 8% | 4% | - | - | 12% |
| Elite Investment | 7 | 10% | 7% | 5% | 3% | 28.5% |

### **Perfect for:**
- Multiple insurance products with different commission structures
- Testing different incentive models per product
- Competitive product positioning
- Agency-managed commission configurations

---

**The product-based commission system gives you complete flexibility to configure each product independently!** 🎯
