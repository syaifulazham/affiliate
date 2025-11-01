# Prisma Schema Documentation
## Multi-Principal Insurance Affiliate Platform - Malaysia

---

## Overview

This document provides comprehensive documentation for the Prisma schema designed specifically for a Malaysian insurance affiliate platform with multi-tier commission tracking.

---

## Table of Contents

1. [Malaysia-Specific Features](#malaysia-specific-features)
2. [Core Models](#core-models)
3. [Usage Examples](#usage-examples)
4. [Query Patterns](#query-patterns)
5. [Migration Guide](#migration-guide)
6. [Best Practices](#best-practices)

---

## Malaysia-Specific Features

### 1. **Malaysian States Enum**
All 16 Malaysian states and federal territories are included:
```prisma
enum MalaysianState {
  JOHOR, KEDAH, KELANTAN, MELAKA, NEGERI_SEMBILAN,
  PAHANG, PENANG, PERAK, PERLIS, SABAH, SARAWAK,
  SELANGOR, TERENGGANU, WP_KUALA_LUMPUR, WP_LABUAN, WP_PUTRAJAYA
}
```

### 2. **NRIC (Malaysian IC) Support**
```prisma
identificationType  IdentificationType  @default(NRIC)
identificationNo    String              @unique // Format: 123456-12-1234
```

### 3. **Malaysian Banking System**
```prisma
model BankingInfo {
  bankName          String    // Maybank, CIMB, Public Bank, etc.
  accountNumber     String
  ewalletProvider   String?   // TouchNGo, GrabPay, Boost
}
```

### 4. **Currency & Postcode**
- All amounts default to MYR (Malaysian Ringgit)
- Postcode format: 5 digits
- Phone format: +60 (Malaysian country code)

---

## Core Models

### **User Management**

#### User
Central user model with role-based access and referral hierarchy.

**Available Roles:**
- `SUPER_ADMIN` - Full platform control
- `AGENCY_ADMIN` - Manages agency, principals, products, and affiliates
- `AFFILIATE_MEMBER` - Promotes products and earns commissions
- `VIEWER` - Read-only access for reports

**Note:** Principal companies (insurance providers) do not have direct app access. Agency admins register and manage all principal details, products, and commission structures.

```typescript
// Create new affiliate member
const user = await prisma.user.create({
  data: {
    email: "john@example.com",
    phone: "+60123456789",
    password: hashedPassword,
    role: "AFFILIATE_MEMBER",
    status: "PENDING_VERIFICATION",
    referredById: referrerId, // Link to referrer
    profile: {
      create: {
        firstName: "John",
        lastName: "Tan",
        identificationType: "NRIC",
        identificationNo: "900101-01-1234",
        address1: "No 123, Jalan Raja",
        city: "Kuala Lumpur",
        state: "WP_KUALA_LUMPUR",
        postcode: "50000"
      }
    },
    referralCode: {
      create: {
        code: "JOHN2024"
      }
    }
  }
});
```

#### UserProfile
Malaysian-specific profile information.

**Key Fields:**
- `identificationType`: NRIC, Passport, or Business Registration
- `identificationNo`: Unique identifier (NRIC format for Malaysians)
- `state`: Malaysian state enum
- `postcode`: 5-digit Malaysian postcode
- `agencyRegNo`: SSM registration for agencies

#### BankingInfo
Secure storage of Malaysian banking details.

```typescript
// Add banking information
const banking = await prisma.bankingInfo.create({
  data: {
    userId: user.id,
    bankName: "Maybank",
    accountHolderName: "John Tan",
    accountNumber: "1234567890",
    accountType: "Savings",
    ewalletProvider: "TouchNGo",
    ewalletNumber: "+60123456789"
  }
});
```

---

### **Referral System**

#### Multi-Level Referral Hierarchy

```typescript
// Get user's complete downline (3 levels)
const userWithDownline = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    referrals: {
      include: {
        referrals: {
          include: {
            referrals: true // Level 3
          }
        }
      }
    }
  }
});

// Count total referrals by tier
const referralStats = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    _count: {
      select: { referrals: true }
    },
    referrals: {
      include: {
        _count: {
          select: { referrals: true }
        }
      }
    }
  }
});
```

#### ReferralCode
Unique referral codes for tracking.

```typescript
// Generate referral link
const referralCode = await prisma.referralCode.findUnique({
  where: { userId: userId },
  select: {
    code: true,
    customUrl: true,
    clickCount: true,
    signupCount: true
  }
});

// Track click
const click = await prisma.referralClick.create({
  data: {
    referralCodeId: referralCode.id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
    state: "SELANGOR",
    city: "Petaling Jaya"
  }
});
```

---

### **Products & Principals**

#### Principal
Insurance companies/providers in Malaysia.

**Important:** Principals do not have app access. Agency admins register and manage all principal information.

```typescript
// Agency admin creates principal (insurance company)
const principal = await prisma.principal.create({
  data: {
    name: "Allianz Malaysia",
    code: "ALLIANZ",
    companyRegNo: "123456-A", // SSM Registration
    licenseNo: "BNM-001", // Bank Negara Malaysia license
    email: "partner@allianz.com.my",
    phone: "+60321234567",
    state: "WP_KUALA_LUMPUR"
  }
});
```

#### Product
Insurance products with Malaysian pricing (MYR).

```typescript
// Create insurance product
const product = await prisma.product.create({
  data: {
    principalId: principal.id,
    name: "Life Shield Plus",
    code: "ALLIANZ-LIFE-001",
    category: "LIFE_INSURANCE",
    description: "Comprehensive life insurance coverage",
    basePrice: new Decimal("150.00"), // Monthly premium in MYR
    currency: "MYR",
    coverageAmount: new Decimal("500000.00"), // RM500,000 coverage
    minAge: 18,
    maxAge: 65,
    status: "ACTIVE",
    slug: "life-shield-plus"
  }
});
```

---

### **Commission System**

#### Multi-Tier Commission Structure

```typescript
// Create commission structure
const structure = await prisma.commissionStructure.create({
  data: {
    principalId: principal.id,
    name: "Standard 3-Tier",
    maxTierLevel: 3,
    commissionRates: {
      create: {
        productId: product.id,
        tier1Rate: new Decimal("5.00"), // 5%
        tier2Rate: new Decimal("2.00"), // 2%
        tier3Rate: new Decimal("1.00")  // 1%
      }
    }
  }
});
```

#### Calculate Commissions

```typescript
// When a transaction occurs
async function calculateCommissions(transactionId: string, buyerId: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { product: true }
  });

  const buyer = await prisma.user.findUnique({
    where: { id: buyerId },
    include: {
      referredBy: {
        include: {
          referredBy: {
            include: {
              referredBy: true
            }
          }
        }
      }
    }
  });

  const commissionRate = await prisma.commissionRate.findFirst({
    where: { productId: transaction.productId }
  });

  const commissions = [];

  // Tier 1 - Direct referrer
  if (buyer.referredBy) {
    const tier1Amount = transaction.amount.mul(commissionRate.tier1Rate).div(100);
    commissions.push({
      userId: buyer.referredBy.id,
      transactionId: transaction.id,
      tier: "TIER_1",
      tierLevel: 1,
      rate: commissionRate.tier1Rate,
      baseAmount: transaction.amount,
      commissionAmount: tier1Amount,
      status: "PENDING"
    });

    // Tier 2 - Referrer's referrer
    if (buyer.referredBy.referredBy) {
      const tier2Amount = transaction.amount.mul(commissionRate.tier2Rate).div(100);
      commissions.push({
        userId: buyer.referredBy.referredBy.id,
        transactionId: transaction.id,
        tier: "TIER_2",
        tierLevel: 2,
        rate: commissionRate.tier2Rate,
        baseAmount: transaction.amount,
        commissionAmount: tier2Amount,
        status: "PENDING"
      });

      // Tier 3
      if (buyer.referredBy.referredBy.referredBy) {
        const tier3Amount = transaction.amount.mul(commissionRate.tier3Rate).div(100);
        commissions.push({
          userId: buyer.referredBy.referredBy.referredBy.id,
          transactionId: transaction.id,
          tier: "TIER_3",
          tierLevel: 3,
          rate: commissionRate.tier3Rate,
          baseAmount: transaction.amount,
          commissionAmount: tier3Amount,
          status: "PENDING"
        });
      }
    }
  }

  // Create all commissions
  await prisma.commission.createMany({
    data: commissions
  });

  return commissions;
}
```

---

### **Transactions**

#### Create Insurance Purchase Transaction

```typescript
// Create transaction with policy details
const transaction = await prisma.transaction.create({
  data: {
    userId: buyerId,
    productId: productId,
    transactionNo: `TXN-${Date.now()}`,
    amount: new Decimal("1500.00"), // Annual premium
    tax: new Decimal("90.00"), // 6% SST
    totalAmount: new Decimal("1590.00"),
    currency: "MYR",
    paymentMethod: "ONLINE_BANKING",
    paymentReference: "FPX-123456789",
    status: "COMPLETED",
    paidAt: new Date(),
    policyNumber: `POL-${Date.now()}`,
    policyStartDate: new Date(),
    policyEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
  }
});

// Trigger commission calculation
await calculateCommissions(transaction.id, buyerId);
```

---

### **Payout System**

#### Request Payout

```typescript
// User requests payout
const payout = await prisma.payoutRequest.create({
  data: {
    userId: userId,
    requestNo: `PAYOUT-${Date.now()}`,
    amount: new Decimal("500.00"),
    currency: "MYR",
    bankName: "Maybank",
    accountNumber: "1234567890",
    accountHolderName: "John Tan",
    status: "REQUESTED"
  }
});
```

#### Process Payout

```typescript
// Admin approves payout
const approved = await prisma.payoutRequest.update({
  where: { id: payoutId },
  data: {
    status: "APPROVED",
    approvedAt: new Date(),
    approvedBy: adminId
  }
});

// After bank transfer
const completed = await prisma.payoutRequest.update({
  where: { id: payoutId },
  data: {
    status: "COMPLETED",
    completedAt: new Date(),
    paymentReference: "BANK-REF-123456"
  }
});
```

---

## Query Patterns

### **Dashboard Statistics**

```typescript
// Affiliate member dashboard
async function getAffiliateDashboard(userId: string) {
  // Total earnings
  const earnings = await prisma.commission.aggregate({
    where: { userId, status: "PAID" },
    _sum: { commissionAmount: true }
  });

  // Pending commissions
  const pending = await prisma.commission.aggregate({
    where: { userId, status: "PENDING" },
    _sum: { commissionAmount: true }
  });

  // Referral counts
  const referralStats = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      _count: {
        select: { referrals: true }
      }
    }
  });

  // Recent transactions
  const recentTransactions = await prisma.transaction.findMany({
    where: {
      commissions: {
        some: { userId }
      }
    },
    include: {
      product: true,
      user: {
        select: {
          profile: {
            select: { firstName: true, lastName: true }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" },
    take: 10
  });

  return {
    totalEarnings: earnings._sum.commissionAmount || 0,
    pendingEarnings: pending._sum.commissionAmount || 0,
    totalReferrals: referralStats._count.referrals,
    recentTransactions
  };
}
```

### **Admin Analytics**

```typescript
// Platform-wide statistics
async function getPlatformAnalytics() {
  // Total users by role
  const usersByRole = await prisma.user.groupBy({
    by: ["role"],
    _count: true
  });

  // Total transactions by status
  const transactionStats = await prisma.transaction.groupBy({
    by: ["status"],
    _sum: { totalAmount: true },
    _count: true
  });

  // Commissions by status
  const commissionStats = await prisma.commission.groupBy({
    by: ["status"],
    _sum: { commissionAmount: true },
    _count: true
  });

  // Top performers (by state)
  const topByState = await prisma.userProfile.groupBy({
    by: ["state"],
    _count: true,
    orderBy: { _count: { state: "desc" } }
  });

  return {
    usersByRole,
    transactionStats,
    commissionStats,
    topByState
  };
}
```

### **Referral Hierarchy Query**

```typescript
// Get complete genealogy tree
async function getReferralTree(userId: string, depth: number = 3) {
  const getLevel = (level: number): any => {
    if (level >= depth) return true;
    
    return {
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            state: true
          }
        },
        _count: {
          select: {
            transactions: true,
            commissions: true
          }
        },
        referrals: getLevel(level + 1)
      }
    };
  };

  return await prisma.user.findUnique({
    where: { id: userId },
    include: {
      referrals: getLevel(1)
    }
  });
}
```

---

## Migration Guide

### Initial Setup

```bash
# 1. Install Prisma
npm install prisma @prisma/client

# 2. Initialize Prisma
npx prisma init

# 3. Copy the schema to prisma/schema.prisma

# 4. Set DATABASE_URL in .env
DATABASE_URL="postgresql://user:password@localhost:5432/affiliate_db"

# 5. Create initial migration
npx prisma migrate dev --name init

# 6. Generate Prisma Client
npx prisma generate

# 7. (Optional) Open Prisma Studio
npx prisma studio
```

### Seed Database

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

async function main() {
  // Create principals
  const allianz = await prisma.principal.create({
    data: {
      name: "Allianz Malaysia",
      code: "ALLIANZ",
      email: "contact@allianz.com.my",
      phone: "+60321234567",
      state: "WP_KUALA_LUMPUR"
    }
  });

  // Create products
  const product = await prisma.product.create({
    data: {
      principalId: allianz.id,
      name: "Life Protection Plus",
      code: "ALLIANZ-LIFE-001",
      category: "LIFE_INSURANCE",
      description: "Comprehensive life insurance",
      basePrice: new Decimal("200.00"),
      coverageAmount: new Decimal("500000.00"),
      status: "ACTIVE",
      slug: "life-protection-plus"
    }
  });

  // Create commission structure
  await prisma.commissionStructure.create({
    data: {
      principalId: allianz.id,
      name: "Standard 3-Tier",
      commissionRates: {
        create: {
          productId: product.id,
          tier1Rate: new Decimal("5.00"),
          tier2Rate: new Decimal("2.00"),
          tier3Rate: new Decimal("1.00")
        }
      }
    }
  });

  console.log("Seed completed!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Run seed:
```bash
npx prisma db seed
```

---

## Best Practices

### 1. **Use Decimal for Money**
```typescript
// ✅ Correct
amount: new Decimal("100.50")

// ❌ Wrong (floating point errors)
amount: 100.50
```

### 2. **Transaction Safety**
```typescript
// Use Prisma transactions for related operations
await prisma.$transaction(async (tx) => {
  const transaction = await tx.transaction.create({...});
  await tx.commission.createMany({...});
  await tx.notification.create({...});
});
```

### 3. **Soft Deletes**
```typescript
// Don't delete, mark as deleted
await prisma.user.update({
  where: { id },
  data: { deletedAt: new Date() }
});

// Filter out deleted records
const activeUsers = await prisma.user.findMany({
  where: { deletedAt: null }
});
```

### 4. **Indexing**
The schema includes optimized indexes for:
- Foreign keys
- Frequently queried fields (email, phone, status)
- Date ranges (createdAt)
- Composite queries (userId + status)

### 5. **Malaysian Phone Format**
```typescript
// Validate and format Malaysian phone numbers
function formatMalaysianPhone(phone: string): string {
  // Remove spaces/dashes
  phone = phone.replace(/[\s-]/g, '');
  
  // Add +60 if not present
  if (!phone.startsWith('+60')) {
    phone = phone.startsWith('0') 
      ? '+60' + phone.substring(1)
      : '+60' + phone;
  }
  
  return phone;
}
```

### 6. **NRIC Validation**
```typescript
// Validate Malaysian NRIC format
function validateNRIC(nric: string): boolean {
  const pattern = /^\d{6}-\d{2}-\d{4}$/;
  return pattern.test(nric);
}
```

---

## Summary

This Prisma schema provides:

✅ **Malaysia-specific features** (NRIC, states, banking, currency)  
✅ **Multi-tier referral system** (up to 3 levels)  
✅ **Complex commission calculations** with Decimal precision  
✅ **Complete audit trail** with logs and timestamps  
✅ **Flexible product management** for multiple insurance types  
✅ **Secure authentication** with sessions and password resets  
✅ **Notification system** (email, SMS, push, in-app)  
✅ **Optimized indexes** for performance  
✅ **Type-safe queries** with full TypeScript support  

The schema is production-ready and scalable for a Malaysian insurance affiliate platform! 🇲🇾
