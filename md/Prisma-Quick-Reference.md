# Prisma Schema - Quick Reference Guide
## Malaysian Insurance Affiliate Platform

---

## 🇲🇾 Malaysia-Specific Features

### **1. Malaysian States**
```typescript
enum MalaysianState {
  JOHOR, KEDAH, KELANTAN, MELAKA, NEGERI_SEMBILAN,
  PAHANG, PENANG, PERAK, PERLIS, SABAH, SARAWAK,
  SELANGOR, TERENGGANU, 
  WP_KUALA_LUMPUR, WP_LABUAN, WP_PUTRAJAYA
}
```

### **2. NRIC Format**
- **Format:** `123456-12-1234` (YYMMDD-PB-XXXX)
- **Validation:** Unique, required for Malaysians
- **Alternative:** Passport for foreigners

### **3. Malaysian Banks**
Major banks supported:
- Maybank
- CIMB Bank
- Public Bank
- RHB Bank
- Hong Leong Bank
- AmBank
- Bank Islam
- Bank Rakyat

### **4. E-Wallets**
- TouchNGo
- GrabPay
- Boost
- ShopeePay
- BigPay

### **5. Currency**
- **Default:** MYR (Malaysian Ringgit)
- **Format:** Decimal(10, 2)
- **All prices in RM**

### **6. Phone Numbers**
- **Format:** `+60123456789`
- **Country Code:** +60
- **Mobile:** 10-11 digits

### **7. Postcode**
- **Format:** 5 digits
- **Example:** 50000 (KL), 40000 (Shah Alam)

---

## 📊 Database Schema Overview

### **Total Models:** 21

| Category | Models | Count |
|----------|--------|-------|
| **User Management** | User, UserProfile, BankingInfo | 3 |
| **Authentication** | UserSession, PasswordReset | 2 |
| **Business** | Principal, Product | 2 |
| **Referrals** | ReferralCode, ReferralClick | 2 |
| **Commissions** | CommissionStructure, CommissionRate, Commission | 3 |
| **Transactions** | Transaction, PayoutRequest | 2 |
| **Communication** | Notification, EmailTemplate, SmsTemplate | 3 |
| **System** | SystemSetting, AuditLog | 2 |

### **Total Enums:** 14

### **User Roles:**
- `SUPER_ADMIN` - Full platform control
- `AGENCY_ADMIN` - Manages agency, principals, products, affiliates
- `AFFILIATE_MEMBER` - Promotes products, earns commissions
- `VIEWER` - Read-only reports access

**Note:** Principals (insurance companies) don't use the app. Agency admins manage all principal data.

---

## 🚀 Common Operations

### **1. Create User with Profile**
```typescript
await prisma.user.create({
  data: {
    email: "john@example.com",
    phone: "+60123456789",
    password: hashedPassword,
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
    }
  }
});
```

### **2. Calculate Multi-Tier Commissions**
```typescript
// Tier 1: 5% of RM1,000 = RM50
// Tier 2: 2% of RM1,000 = RM20
// Tier 3: 1% of RM1,000 = RM10

const commissions = [
  { userId: tier1UserId, tier: "TIER_1", rate: 5.00, amount: 50.00 },
  { userId: tier2UserId, tier: "TIER_2", rate: 2.00, amount: 20.00 },
  { userId: tier3UserId, tier: "TIER_3", rate: 1.00, amount: 10.00 }
];

await prisma.commission.createMany({ data: commissions });
```

### **3. Get Affiliate Dashboard**
```typescript
const dashboard = {
  totalEarnings: await prisma.commission.aggregate({
    where: { userId, status: "PAID" },
    _sum: { commissionAmount: true }
  }),
  pendingEarnings: await prisma.commission.aggregate({
    where: { userId, status: "PENDING" },
    _sum: { commissionAmount: true }
  }),
  totalReferrals: await prisma.user.count({
    where: { referredById: userId }
  })
};
```

### **4. Track Referral Click**
```typescript
await prisma.referralClick.create({
  data: {
    referralCodeId: codeId,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
    state: "SELANGOR",
    city: "Petaling Jaya"
  }
});
```

### **5. Process Payout Request**
```typescript
await prisma.payoutRequest.update({
  where: { id: payoutId },
  data: {
    status: "COMPLETED",
    completedAt: new Date(),
    paymentReference: "BANK-REF-123456"
  }
});
```

---

## 📈 Performance Tips

### **Optimized Indexes**
```typescript
// Already included in schema:
@@index([email])           // Fast user lookup
@@index([phone])           // Fast phone search
@@index([userId, status])  // Commission queries
@@index([referredById])    // Referral hierarchy
@@index([createdAt])       // Date range queries
@@fulltext([name, description]) // Product search
```

### **Efficient Queries**
```typescript
// ✅ Good: Use include for relations
const user = await prisma.user.findUnique({
  where: { id },
  include: { profile: true, bankingInfo: true }
});

// ✅ Good: Use select for specific fields
const users = await prisma.user.findMany({
  select: { id: true, email: true, profile: { select: { firstName: true } } }
});

// ❌ Bad: Multiple separate queries (N+1)
const users = await prisma.user.findMany();
for (const user of users) {
  const profile = await prisma.userProfile.findUnique({ where: { userId: user.id } });
}
```

---

## 🔐 Security Features

### **1. Password Hashing**
```typescript
import bcrypt from 'bcrypt';

// Hash password before storing
const hashedPassword = await bcrypt.hash(password, 12);

// Verify password
const isValid = await bcrypt.compare(inputPassword, user.password);
```

### **2. JWT Sessions**
```typescript
// Store session with refresh token
await prisma.userSession.create({
  data: {
    userId: user.id,
    token: accessToken,
    refreshToken: refreshToken,
    ipAddress: req.ip,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 min
  }
});
```

### **3. Audit Logging**
```typescript
// Log all sensitive actions
await prisma.auditLog.create({
  data: {
    userId: user.id,
    action: "COMMISSION_APPROVED",
    entity: "Commission",
    entityId: commissionId,
    ipAddress: req.ip,
    oldValues: { status: "PENDING" },
    newValues: { status: "APPROVED" }
  }
});
```

---

## 💰 Commission Calculation Examples

### **Scenario 1: Direct Sale**
```
User A refers User B
User B buys RM1,000 policy

Result:
- User A (Tier 1): RM1,000 × 5% = RM50
```

### **Scenario 2: Two-Level Deep**
```
User A refers User B
User B refers User C
User C buys RM1,000 policy

Result:
- User B (Tier 1): RM1,000 × 5% = RM50
- User A (Tier 2): RM1,000 × 2% = RM20
```

### **Scenario 3: Three-Level Deep (Maximum)**
```
User A refers User B
User B refers User C
User C refers User D
User D buys RM1,000 policy

Result:
- User C (Tier 1): RM1,000 × 5% = RM50
- User B (Tier 2): RM1,000 × 2% = RM20
- User A (Tier 3): RM1,000 × 1% = RM10
Total commissions paid: RM80 (8% of sale)
```

---

## 🧪 Testing Queries

### **1. Seed Test Data**
```typescript
// Create test users with referral hierarchy
const userA = await prisma.user.create({
  data: {
    email: "userA@test.com",
    phone: "+60123456781",
    password: "hashed",
    profile: { create: { /* ... */ } },
    referralCode: { create: { code: "USERA" } }
  }
});

const userB = await prisma.user.create({
  data: {
    email: "userB@test.com",
    phone: "+60123456782",
    password: "hashed",
    referredById: userA.id,
    profile: { create: { /* ... */ } },
    referralCode: { create: { code: "USERB" } }
  }
});
```

### **2. Test Commission Calculation**
```typescript
// Create test transaction
const transaction = await prisma.transaction.create({
  data: {
    userId: userB.id,
    productId: product.id,
    transactionNo: "TEST-001",
    amount: new Decimal("1000.00"),
    totalAmount: new Decimal("1000.00"),
    status: "COMPLETED"
  }
});

// Calculate and verify commissions
// Expected: Tier 1 = RM50
```

---

## 🛠️ Utility Functions

### **Malaysian NRIC Validator**
```typescript
function validateNRIC(nric: string): boolean {
  const pattern = /^\d{6}-\d{2}-\d{4}$/;
  return pattern.test(nric);
}

// Usage
validateNRIC("900101-01-1234") // ✅ true
validateNRIC("900101011234")   // ❌ false
```

### **Phone Formatter**
```typescript
function formatMalaysianPhone(phone: string): string {
  phone = phone.replace(/[\s-]/g, '');
  if (!phone.startsWith('+60')) {
    phone = phone.startsWith('0') 
      ? '+60' + phone.substring(1)
      : '+60' + phone;
  }
  return phone;
}

// Usage
formatMalaysianPhone("0123456789")    // +60123456789
formatMalaysianPhone("123456789")     // +60123456789
formatMalaysianPhone("+60123456789")  // +60123456789
```

### **Commission Calculator**
```typescript
function calculateCommissionAmount(
  baseAmount: Decimal,
  rate: Decimal
): Decimal {
  return baseAmount.mul(rate).div(100);
}

// Usage
const commission = calculateCommissionAmount(
  new Decimal("1000.00"), 
  new Decimal("5.00")
); // RM50.00
```

---

## 📦 Installation & Setup

### **1. Install Dependencies**
```bash
npm install prisma @prisma/client
npm install -D @types/node typescript ts-node
```

### **2. Environment Variables**
```env
# .env
DATABASE_URL="postgresql://user:password@localhost:5432/affiliate_db"
```

### **3. Initialize Database**
```bash
# Create migration
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate

# Seed database
npx prisma db seed

# Open Prisma Studio
npx prisma studio
```

---

## 🎯 Key Takeaways

✅ **Malaysia-specific**: NRIC, states, banks, e-wallets  
✅ **Multi-tier referrals**: Up to 3 levels deep  
✅ **Precise calculations**: Decimal type for money  
✅ **Type-safe**: Full TypeScript support  
✅ **Optimized**: Proper indexes for performance  
✅ **Secure**: Audit logs, session management  
✅ **Scalable**: Production-ready schema  
✅ **Flexible**: JSON fields for extensibility  

---

## 📚 Related Files

- `prisma-schema-complete.prisma` - Full schema definition
- `12-Prisma-Schema-Documentation.md` - Detailed documentation
- `00-Framework-Architecture-Blueprint.md` - Overall architecture

---

**Schema Version:** 1.0  
**Last Updated:** Nov 1, 2025  
**Target:** Malaysian Insurance Affiliate Platform 🇲🇾
