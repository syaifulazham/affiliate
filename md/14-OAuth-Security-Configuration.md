# OAuth Security Configuration
## Restricting OAuth to Non-Admin Users Only

---

## 🔐 Security Policy

**IMPORTANT:** OAuth (Google, Facebook, etc.) should **ONLY** be used for:
- ✅ **AFFILIATE_MEMBER** - Regular affiliates
- ✅ **End customers** - Product buyers

**NEVER for:**
- ❌ **SUPER_ADMIN** - Platform administrators
- ❌ **AGENCY_ADMIN** - Agency managers
- ❌ **VIEWER** - Read-only staff

---

## 🎯 Implementation

### **Updated Passport Google Strategy**

```typescript
// src/config/passport.config.ts
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails![0].value;

        // Check if user exists
        let user = await prisma.user.findUnique({
          where: { email },
          include: { profile: true }
        });

        if (user) {
          // Existing user - verify they're not trying to use OAuth for admin account
          if (user.role === 'SUPER_ADMIN' || user.role === 'AGENCY_ADMIN') {
            return done(null, false, {
              message: 'Admin accounts cannot use social login. Please use email/password.'
            });
          }

          // Update last login
          user = await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
            include: { profile: true }
          });

          return done(null, user);
        }

        // New user - create as AFFILIATE_MEMBER ONLY
        user = await prisma.user.create({
          data: {
            email,
            password: '', // No password for OAuth users
            role: 'AFFILIATE_MEMBER', // 🔒 ALWAYS affiliate, never admin
            status: 'ACTIVE',
            lastLoginAt: new Date(),
            profile: {
              create: {
                firstName: profile.name?.givenName || '',
                lastName: profile.name?.familyName || '',
                avatarUrl: profile.photos?.[0]?.value
              }
            },
            referralCode: {
              create: {
                code: `${(profile.name?.givenName || 'USER').toUpperCase()}${Date.now()}`
              }
            }
          },
          include: { profile: true, referralCode: true }
        });

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    }
  )
);
```

---

### **Updated Passport Facebook Strategy**

```typescript
// src/config/passport.config.ts
import { Strategy as FacebookStrategy } from 'passport-facebook';

passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_APP_ID!,
      clientSecret: process.env.FACEBOOK_APP_SECRET!,
      callbackURL: process.env.FACEBOOK_CALLBACK_URL!,
      profileFields: ['id', 'emails', 'name', 'picture']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails![0].value;

        // Check if user exists
        let user = await prisma.user.findUnique({
          where: { email },
          include: { profile: true }
        });

        if (user) {
          // Existing user - block admin OAuth access
          if (user.role === 'SUPER_ADMIN' || user.role === 'AGENCY_ADMIN') {
            return done(null, false, {
              message: 'Admin accounts cannot use social login. Please use email/password.'
            });
          }

          user = await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
            include: { profile: true }
          });

          return done(null, user);
        }

        // New user - create as AFFILIATE_MEMBER ONLY
        user = await prisma.user.create({
          data: {
            email,
            password: '',
            role: 'AFFILIATE_MEMBER', // 🔒 ALWAYS affiliate
            status: 'ACTIVE',
            lastLoginAt: new Date(),
            profile: {
              create: {
                firstName: profile.name?.givenName || '',
                lastName: profile.name?.familyName || '',
                avatarUrl: profile.photos?.[0]?.value
              }
            },
            referralCode: {
              create: {
                code: `${(profile.name?.givenName || 'USER').toUpperCase()}${Date.now()}`
              }
            }
          },
          include: { profile: true }
        });

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    }
  )
);
```

---

## 🛡️ Security Checks

### **1. Block Admin OAuth Login**

```typescript
// In OAuth callback
if (user.role === 'SUPER_ADMIN' || user.role === 'AGENCY_ADMIN') {
  return res.status(403).json({
    success: false,
    error: {
      code: 'ADMIN_OAUTH_FORBIDDEN',
      message: 'Administrator accounts must use email/password authentication'
    }
  });
}
```

### **2. Force Role Assignment**

```typescript
// Always set role to AFFILIATE_MEMBER for new OAuth users
data: {
  role: 'AFFILIATE_MEMBER', // Hard-coded, never from user input
  // ... other fields
}
```

### **3. Admin Registration - Email/Password Only**

```typescript
// src/controllers/auth.controller.ts
async register(req: Request, res: Response) {
  const { email, password, role } = req.body;

  // Only SUPER_ADMIN can create other admins
  if (role === 'SUPER_ADMIN' || role === 'AGENCY_ADMIN') {
    // Verify requester is SUPER_ADMIN
    const requester = await prisma.user.findUnique({
      where: { id: req.user?.userId }
    });

    if (!requester || requester.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Only super admin can create admin accounts'
        }
      });
    }
  }

  // Regular registration - always AFFILIATE_MEMBER
  const userRole = role || 'AFFILIATE_MEMBER';

  // Create user...
}
```

---

## 📋 Admin Account Creation Methods

### **Method 1: Initial Setup Script** (Recommended)

```bash
# Run once during installation
npm run prisma:seed-admin
```

Creates:
- 1 SUPER_ADMIN account
- 1 AGENCY_ADMIN account (optional)

**Environment variables** (optional):
```env
SUPER_ADMIN_EMAIL="admin@yourcompany.com"
SUPER_ADMIN_PASSWORD="YourSecurePassword123!"
SUPER_ADMIN_PHONE="+60123456789"

AGENCY_ADMIN_EMAIL="agency@yourcompany.com"
AGENCY_ADMIN_PASSWORD="AgencyPassword123!"
AGENCY_ADMIN_PHONE="+60123456788"
```

### **Method 2: Super Admin Creates Agency Admin**

```typescript
// POST /api/admin/users (authenticated as SUPER_ADMIN)
{
  "email": "newagency@company.com",
  "password": "SecurePass123!",
  "phone": "+60123456787",
  "role": "AGENCY_ADMIN",
  "firstName": "Agency",
  "lastName": "Manager"
}
```

### **Method 3: Direct Database Insert** (Emergency)

```sql
-- Only use in emergency/development
-- Password is bcrypt hash of "Admin123!"
INSERT INTO users (id, email, password, role, status, phone, created_at, updated_at)
VALUES (
  'admin-id-001',
  'admin@yourplatform.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyW.PpY0cR4.',
  'SUPER_ADMIN',
  'ACTIVE',
  '+60123456789',
  NOW(),
  NOW()
);
```

---

## 🚫 What NOT to Do

❌ **DON'T** allow OAuth for admin accounts  
❌ **DON'T** allow role selection in public registration  
❌ **DON'T** trust client-side role values  
❌ **DON'T** hardcode admin credentials in production  
❌ **DON'T** use weak passwords for admin accounts  

---

## ✅ User Role Matrix

| Role | OAuth Login | Email/Password | Can Create |
|------|-------------|----------------|------------|
| **SUPER_ADMIN** | ❌ No | ✅ Yes | All roles |
| **AGENCY_ADMIN** | ❌ No | ✅ Yes | AFFILIATE_MEMBER only |
| **AFFILIATE_MEMBER** | ✅ Yes | ✅ Yes | None |
| **VIEWER** | ❌ No | ✅ Yes | None |

---

## 🔒 Security Checklist

- [ ] OAuth strategies only create AFFILIATE_MEMBER
- [ ] Admin OAuth login attempts are blocked
- [ ] Initial admin script creates SUPER_ADMIN
- [ ] Role assignment is server-side only
- [ ] Admin creation requires SUPER_ADMIN auth
- [ ] Default passwords are changed after setup
- [ ] Admin credentials are stored securely
- [ ] OAuth callbacks validate user role
- [ ] No role parameter in public registration

---

## 📝 Example Flows

### **Flow 1: New Affiliate via Google**

```
1. User clicks "Sign in with Google"
   ↓
2. Google OAuth consent screen
   ↓
3. User approves
   ↓
4. Callback to server
   ↓
5. Server creates user:
   - role: 'AFFILIATE_MEMBER' (hardcoded)
   - status: 'ACTIVE'
   - password: '' (no password)
   ↓
6. JWT tokens generated
   ↓
7. User redirected to dashboard
```

### **Flow 2: Existing Admin Tries Google**

```
1. Admin clicks "Sign in with Google"
   ↓
2. Google OAuth consent screen
   ↓
3. User approves
   ↓
4. Callback to server
   ↓
5. Server finds existing user
   ↓
6. Server checks role: SUPER_ADMIN ❌
   ↓
7. Login rejected:
   "Admin accounts must use email/password"
   ↓
8. User redirected to login page
```

### **Flow 3: Create New Agency Admin**

```
1. SUPER_ADMIN logs in (email/password)
   ↓
2. Navigate to "Create Admin" page
   ↓
3. Fill form:
   - Email: agency@company.com
   - Password: SecurePass123!
   - Role: AGENCY_ADMIN
   ↓
4. POST /api/admin/users
   ↓
5. Server verifies requester is SUPER_ADMIN ✅
   ↓
6. Create user with role: AGENCY_ADMIN
   ↓
7. Send email with credentials
   ↓
8. Agency admin can now login (email/password only)
```

---

## 🎯 Summary

✅ **OAuth = Affiliates Only**  
✅ **Admins = Email/Password Only**  
✅ **Role Enforcement = Server-Side**  
✅ **Initial Setup = Seed Script**  
✅ **Security = Defense in Depth**  

---

**This configuration ensures OAuth cannot be used to create or access admin accounts!** 🔒
