# Insurance Affiliate Platform - Malaysia 🇲🇾

Multi-Principal Insurance Affiliate Program with dynamic multi-tier commission tracking.

## ✅ Database Initialized

Your database has been successfully set up with:
- ✅ All tables created (21 models)
- ✅ Sample principal (Allianz Malaysia)
- ✅ 2 sample products (Life & Medical insurance)
- ✅ Commission structures (3-tier)
- ✅ Email templates
- ✅ System settings

---

## 📦 Tech Stack

- **Database:** MySQL
- **ORM:** Prisma
- **Backend:** Node.js + TypeScript + Express
- **Language:** TypeScript

---

## 🗂️ Project Structure

```
/affiliate
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Seed data
│   └── migrations/            # Migration history
├── md/                        # Documentation
│   ├── 00-Framework-Architecture-Blueprint.md
│   ├── 12-Prisma-Schema-Documentation.md
│   ├── Dynamic-Commission-Tiers-Guide.md
│   ├── Prisma-Quick-Reference.md
│   └── prisma-schema-complete.prisma
├── package.json
├── tsconfig.json
└── .env                       # Your MySQL connection
```

---

## 🚀 Quick Start

### 1. **Database Commands**

```bash
# View database in Prisma Studio (GUI)
npm run prisma:studio

# Create new migration after schema changes
npm run prisma:migrate

# Generate Prisma Client after schema changes
npm run prisma:generate

# Reset database (WARNING: Deletes all data)
npm run prisma:reset

# Re-seed database
npm run prisma:seed
```

### 2. **Open Prisma Studio**

```bash
npm run prisma:studio
```

Then open: http://localhost:5555

You can view and edit:
- Principals (insurance companies)
- Products
- Commission structures
- All other tables

---

## 📊 Seeded Data

### Principal
- **Allianz Malaysia**
  - Code: ALLIANZ
  - Location: Kuala Lumpur
  - Status: Active

### Products
1. **Life Protection Plus** (RM200/month)
   - Coverage: RM500,000
   - Category: Life Insurance
   - Commission: 5% / 2% / 1% (3 tiers)

2. **Medical Shield Premium** (RM150/month)
   - Coverage: RM100,000
   - Category: Medical Insurance
   - Commission: 4% / 2% / 1% (3 tiers)

### Commission Structure
- **Standard 3-Tier**
  - Tier 1: 5% (direct referral)
  - Tier 2: 2% (second level)
  - Tier 3: 1% (third level)

---

## 🔑 Key Features

### ✅ Malaysian-Specific
- NRIC validation
- 16 Malaysian states
- Malaysian banks & e-wallets
- MYR currency
- Malaysian phone format (+60)

### ✅ Dynamic Tiers
- Configurable 1-10 tier levels
- Percentage or fixed amounts
- Product-specific rates
- Flexible commission structures

### ✅ User Roles
- `SUPER_ADMIN` - Full platform control
- `AGENCY_ADMIN` - Manages principals, products, affiliates
- `AFFILIATE_MEMBER` - Earns commissions
- `VIEWER` - Read-only access

---

## 📚 Database Models

### Core Models (21 total)

**Users:**
- User
- UserProfile
- BankingInfo
- UserSession
- PasswordReset

**Business:**
- Principal
- Product
- CommissionStructure
- CommissionRate
- Commission
- Transaction
- PayoutRequest

**Referrals:**
- ReferralCode
- ReferralClick

**System:**
- Notification
- EmailTemplate
- SmsTemplate
- SystemSetting
- AuditLog

---

## 🔍 Sample Queries

### Create User with Profile

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const user = await prisma.user.create({
  data: {
    email: "john@example.com",
    phone: "+60123456789",
    password: "hashed_password",
    role: "AFFILIATE_MEMBER",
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

### Get Products with Principals

```typescript
const products = await prisma.product.findMany({
  where: { status: "ACTIVE" },
  include: {
    principal: true,
    commissionRates: {
      include: {
        commissionStructure: true
      }
    }
  }
});
```

### Calculate Commissions

```typescript
const commission = await prisma.commission.create({
  data: {
    transactionId: transaction.id,
    userId: affiliateId,
    tierLevel: 1,
    rate: new Decimal("5.00"),
    baseAmount: new Decimal("1000.00"),
    commissionAmount: new Decimal("50.00"),
    status: "PENDING"
  }
});
```

---

## 🔐 Environment Variables

Your `.env` file contains:

```env
DATABASE_URL="mysql://user:password@localhost:3306/affiliatedb"
```

---

## 📖 Documentation

Detailed documentation available in `/md` folder:

1. **00-Framework-Architecture-Blueprint.md** - System architecture
2. **12-Prisma-Schema-Documentation.md** - Full schema docs
3. **Dynamic-Commission-Tiers-Guide.md** - Commission system guide
4. **Prisma-Quick-Reference.md** - Quick reference guide

---

## 🛠️ Next Steps

### 1. **Explore the Database**
```bash
npm run prisma:studio
```

### 2. **Build Backend API**
- Create Express routes
- Implement authentication (JWT)
- Add business logic
- Set up middleware

### 3. **Add More Features**
- User registration
- Commission calculation
- Payout processing
- Reporting & analytics

---

## 📊 Database Status

```
✅ MySQL Database: Connected
✅ Tables Created: 21 models
✅ Seed Data: Loaded
✅ Prisma Client: Generated
✅ Ready for development!
```

---

## 🎯 Quick Test

Open Prisma Studio and verify:

```bash
npm run prisma:studio
```

Check:
- ✅ Principal: Allianz Malaysia exists
- ✅ Products: 2 products loaded
- ✅ CommissionStructure: Standard 3-Tier exists
- ✅ CommissionRate: 6 rates created (2 products × 3 tiers)

---

## 🚀 Ready to Code!

Your database is fully set up and ready for backend development. Start building your API endpoints and business logic!

---

## 📞 Support

Refer to the documentation in `/md` folder for:
- Schema details
- API patterns
- Query examples
- Best practices

---

**Last Updated:** November 1, 2025  
**Database:** MySQL  
**Status:** ✅ Initialized & Ready
