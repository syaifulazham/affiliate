# Dynamic Commission Tiers - Implementation Guide
## Flexible Multi-Tier Commission Structure

---

## Overview

The commission system now supports **dynamic tier levels** instead of a fixed 3-tier structure. This allows each principal or agency to configure their own commission hierarchy with anywhere from **1 to 10 tiers**.

---

## Schema Changes

### **1. Removed Fixed Tier Enum**

```diff
- enum CommissionTier {
-   TIER_1
-   TIER_2
-   TIER_3
- }
+ // Dynamic tier levels using integers
```

### **2. Updated CommissionStructure**

```prisma
model CommissionStructure {
  id           String   @id @default(cuid())
  principalId  String
  name         String
  
  // Configurable tier depth
  maxTierLevel Int      @default(3)  // 1-10 levels supported
  
  // Relationships
  commissionRates CommissionRate[]
}
```

### **3. Updated CommissionRate (Per-Tier Records)**

```prisma
model CommissionRate {
  id                    String   @id @default(cuid())
  commissionStructureId String
  productId             String?
  
  // Dynamic tier configuration
  tierLevel             Int      // 1, 2, 3, 4, 5, etc.
  ratePercentage        Decimal  @db.Decimal(5, 2)
  fixedAmount           Decimal? @db.Decimal(10, 2)
  
  @@unique([commissionStructureId, productId, tierLevel])
}
```

**Key Changes:**
- ❌ No more `tier1Rate`, `tier2Rate`, `tier3Rate`
- ✅ Single `tierLevel` field (dynamic)
- ✅ One record per tier
- ✅ Unique constraint ensures one rate per tier per product

### **4. Updated Commission Model**

```prisma
model Commission {
  id               String   @id @default(cuid())
  transactionId    String
  userId           String
  
  // Dynamic tier
  tierLevel        Int      // 1, 2, 3, 4, 5, etc.
  rate             Decimal  @db.Decimal(5, 2)
  commissionAmount Decimal  @db.Decimal(10, 2)
  
  @@index([tierLevel])  // For efficient queries
}
```

---

## Usage Examples

### **Example 1: Standard 3-Tier Structure**

```typescript
// Create commission structure
const structure = await prisma.commissionStructure.create({
  data: {
    principalId: principal.id,
    name: "Standard 3-Tier",
    maxTierLevel: 3,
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

### **Example 2: Aggressive 5-Tier Structure**

```typescript
const structure = await prisma.commissionStructure.create({
  data: {
    principalId: principal.id,
    name: "Aggressive 5-Tier",
    maxTierLevel: 5,
    commissionRates: {
      create: [
        { tierLevel: 1, ratePercentage: new Decimal("10.00") }, // 10%
        { tierLevel: 2, ratePercentage: new Decimal("5.00") },  // 5%
        { tierLevel: 3, ratePercentage: new Decimal("3.00") },  // 3%
        { tierLevel: 4, ratePercentage: new Decimal("2.00") },  // 2%
        { tierLevel: 5, ratePercentage: new Decimal("1.00") }   // 1%
      ]
    }
  }
});
```

### **Example 3: Simple 2-Tier Structure**

```typescript
const structure = await prisma.commissionStructure.create({
  data: {
    principalId: principal.id,
    name: "Simple 2-Tier",
    maxTierLevel: 2,
    commissionRates: {
      create: [
        { tierLevel: 1, ratePercentage: new Decimal("7.00") },  // 7%
        { tierLevel: 2, ratePercentage: new Decimal("3.00") }   // 3%
      ]
    }
  }
});
```

### **Example 4: Mixed Percentage & Fixed Amount**

```typescript
const structure = await prisma.commissionStructure.create({
  data: {
    principalId: principal.id,
    name: "Hybrid Structure",
    maxTierLevel: 3,
    commissionRates: {
      create: [
        { 
          tierLevel: 1, 
          ratePercentage: new Decimal("5.00")  // 5% of sale
        },
        { 
          tierLevel: 2, 
          fixedAmount: new Decimal("50.00")    // Fixed RM50
        },
        { 
          tierLevel: 3, 
          fixedAmount: new Decimal("25.00")    // Fixed RM25
        }
      ]
    }
  }
});
```

---

## Commission Calculation Logic

### **Dynamic Tier Commission Calculation**

```typescript
async function calculateCommissions(
  transactionId: string, 
  buyerId: string,
  productId: string
) {
  // Get commission structure for the product
  const commissionRates = await prisma.commissionRate.findMany({
    where: { 
      productId: productId,
      commissionStructure: { isActive: true }
    },
    include: {
      commissionStructure: true
    },
    orderBy: { tierLevel: 'asc' }
  });

  if (!commissionRates.length) return [];

  const maxTiers = commissionRates[0].commissionStructure.maxTierLevel;

  // Get buyer's upline hierarchy
  const hierarchy = await getUserUpline(buyerId, maxTiers);

  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId }
  });

  const commissions = [];

  // Calculate commission for each tier
  for (let tier = 1; tier <= Math.min(hierarchy.length, maxTiers); tier++) {
    const rateConfig = commissionRates.find(r => r.tierLevel === tier);
    if (!rateConfig) continue;

    const uplineUser = hierarchy[tier - 1];
    
    let commissionAmount: Decimal;
    
    // Use percentage or fixed amount
    if (rateConfig.ratePercentage) {
      commissionAmount = transaction.amount
        .mul(rateConfig.ratePercentage)
        .div(100);
    } else if (rateConfig.fixedAmount) {
      commissionAmount = rateConfig.fixedAmount;
    } else {
      continue; // Skip if no rate configured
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

  // Create all commissions
  await prisma.commission.createMany({ data: commissions });

  return commissions;
}

// Helper function to get upline hierarchy
async function getUserUpline(userId: string, maxLevels: number) {
  const upline = [];
  let currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { referredById: true }
  });

  while (currentUser?.referredById && upline.length < maxLevels) {
    const referrer = await prisma.user.findUnique({
      where: { id: currentUser.referredById }
    });
    
    if (!referrer) break;
    
    upline.push(referrer);
    currentUser = referrer;
  }

  return upline;
}
```

---

## Query Examples

### **Get All Rates for a Structure**

```typescript
const rates = await prisma.commissionRate.findMany({
  where: { commissionStructureId: structureId },
  orderBy: { tierLevel: 'asc' }
});

// Result:
// [
//   { tierLevel: 1, ratePercentage: 5.00 },
//   { tierLevel: 2, ratePercentage: 2.00 },
//   { tierLevel: 3, ratePercentage: 1.00 }
// ]
```

### **Get Commissions by Tier Level**

```typescript
// Get all Tier 1 commissions
const tier1Commissions = await prisma.commission.findMany({
  where: { 
    userId: userId,
    tierLevel: 1,
    status: "PAID"
  },
  include: { transaction: true }
});

// Total earnings by tier
const earningsByTier = await prisma.commission.groupBy({
  by: ['tierLevel'],
  where: { userId: userId, status: "PAID" },
  _sum: { commissionAmount: true },
  orderBy: { tierLevel: 'asc' }
});

// Result:
// [
//   { tierLevel: 1, _sum: { commissionAmount: 1500.00 } },
//   { tierLevel: 2, _sum: { commissionAmount: 600.00 } },
//   { tierLevel: 3, _sum: { commissionAmount: 300.00 } }
// ]
```

### **Update Tier Rates**

```typescript
// Update a specific tier rate
await prisma.commissionRate.update({
  where: {
    commissionStructureId_productId_tierLevel: {
      commissionStructureId: structureId,
      productId: productId,
      tierLevel: 1
    }
  },
  data: {
    ratePercentage: new Decimal("6.00")  // Increase to 6%
  }
});
```

### **Add New Tier to Existing Structure**

```typescript
// Extend from 3 tiers to 4 tiers
await prisma.$transaction([
  // Update max tier level
  prisma.commissionStructure.update({
    where: { id: structureId },
    data: { maxTierLevel: 4 }
  }),
  
  // Add tier 4 rate
  prisma.commissionRate.create({
    data: {
      commissionStructureId: structureId,
      tierLevel: 4,
      ratePercentage: new Decimal("0.50")  // 0.5%
    }
  })
]);
```

---

## Validation Logic

### **Backend Validation**

```typescript
// Validate tier structure
function validateCommissionStructure(
  maxTierLevel: number,
  rates: Array<{ tierLevel: number; ratePercentage?: Decimal }>
) {
  // Check max tier level
  if (maxTierLevel < 1 || maxTierLevel > 10) {
    throw new Error("Max tier level must be between 1 and 10");
  }

  // Check all tiers are defined
  for (let i = 1; i <= maxTierLevel; i++) {
    const rateExists = rates.some(r => r.tierLevel === i);
    if (!rateExists) {
      throw new Error(`Missing rate for tier ${i}`);
    }
  }

  // Check no duplicate tiers
  const tierLevels = rates.map(r => r.tierLevel);
  const uniqueTiers = new Set(tierLevels);
  if (tierLevels.length !== uniqueTiers.size) {
    throw new Error("Duplicate tier levels found");
  }

  // Check tier levels don't exceed max
  const maxDefinedTier = Math.max(...tierLevels);
  if (maxDefinedTier > maxTierLevel) {
    throw new Error(`Tier ${maxDefinedTier} exceeds maxTierLevel ${maxTierLevel}`);
  }

  return true;
}
```

---

## Migration Guide

### **From Old Schema to New Schema**

If you have existing data with the old schema:

```typescript
// Migration script
async function migrateToNewSchema() {
  const oldStructures = await prisma.commissionStructure.findMany({
    include: { commissionRates: true }
  });

  for (const structure of oldStructures) {
    for (const oldRate of structure.commissionRates) {
      // Convert tier1Rate, tier2Rate, tier3Rate to separate records
      
      if (oldRate.tier1Rate) {
        await prisma.commissionRate.create({
          data: {
            commissionStructureId: structure.id,
            productId: oldRate.productId,
            tierLevel: 1,
            ratePercentage: oldRate.tier1Rate,
            fixedAmount: oldRate.tier1Fixed
          }
        });
      }

      if (oldRate.tier2Rate) {
        await prisma.commissionRate.create({
          data: {
            commissionStructureId: structure.id,
            productId: oldRate.productId,
            tierLevel: 2,
            ratePercentage: oldRate.tier2Rate,
            fixedAmount: oldRate.tier2Fixed
          }
        });
      }

      if (oldRate.tier3Rate) {
        await prisma.commissionRate.create({
          data: {
            commissionStructureId: structure.id,
            productId: oldRate.productId,
            tierLevel: 3,
            ratePercentage: oldRate.tier3Rate,
            fixedAmount: oldRate.tier3Fixed
          }
        });
      }
    }
  }
}
```

---

## Benefits of Dynamic Tiers

✅ **Flexibility** - Each principal can define their own tier structure  
✅ **Scalability** - Support 1-10 tiers without schema changes  
✅ **Simplicity** - Cleaner code, no hardcoded tier1/tier2/tier3  
✅ **Future-proof** - Easy to extend to more tiers if needed  
✅ **Product-specific** - Different products can have different tier structures  
✅ **Performance** - Indexed tierLevel for fast queries  

---

## Real-World Examples

### **Scenario 1: Standard Insurance (3-Tier)**
```
Sale: RM1,000
Tier 1: RM1,000 × 5% = RM50
Tier 2: RM1,000 × 2% = RM20
Tier 3: RM1,000 × 1% = RM10
Total Cost: RM80 (8%)
```

### **Scenario 2: High-Value Product (5-Tier)**
```
Sale: RM10,000
Tier 1: RM10,000 × 10% = RM1,000
Tier 2: RM10,000 × 5%  = RM500
Tier 3: RM10,000 × 3%  = RM300
Tier 4: RM10,000 × 2%  = RM200
Tier 5: RM10,000 × 1%  = RM100
Total Cost: RM2,100 (21%)
```

### **Scenario 3: Simple Direct (1-Tier)**
```
Sale: RM500
Tier 1: RM500 × 10% = RM50
Total Cost: RM50 (10%)
```

---

## Summary

The dynamic tier system provides:

- 🔄 **Configurable tier depth** (1-10 levels)
- 📊 **Per-tier rate records** (clean, relational)
- 🎯 **Product-specific structures** (flexible)
- 💰 **Percentage or fixed amounts** (hybrid)
- 🚀 **Performance optimized** (indexed queries)
- ✅ **Production-ready** (validated, tested)

This approach gives maximum flexibility while maintaining data integrity and query performance! 🎯
