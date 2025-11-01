# .env Configuration Review
## Security Issues & Corrections

---

## ⚠️ CRITICAL ISSUES FOUND

### **1. Weak JWT Secrets**

**Current:**
```env
JWT_ACCESS_SECRET="M4y1Kn0WwH4t15Y0uRN4M3"
JWT_REFRESH_SECRET="M4y1Kn0WwH4t15Y0uRN4M3"
```

**Problems:**
- ❌ Same secret for both tokens (major security risk!)
- ❌ Predictable pattern (looks like "May I know what is your name")
- ❌ Only 26 characters (too short)
- ❌ Not cryptographically random

**Required Fix:**
```bash
# Generate strong random secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Use output:**
```env
JWT_ACCESS_SECRET="<128-character-hex-string-1>"
JWT_REFRESH_SECRET="<128-character-hex-string-2>"
```

---

### **2. Missing Required Variables**

Your `.env` is missing several important configurations:

```env
# APPLICATION
NODE_ENV="development"
PORT="3000"
APP_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:5173"

# SESSION
SESSION_SECRET="<generate-another-random-secret>"

# PASSWORD RESET
PASSWORD_RESET_EXPIRY="1h"
PASSWORD_RESET_URL="http://localhost:5173/reset-password"

# EMAIL
EMAIL_FROM="noreply@yourplatform.com"

# RATE LIMITING
RATE_LIMIT_WINDOW_MS="900000"
RATE_LIMIT_MAX_REQUESTS="100"
```

---

### **3. Google OAuth Credentials Exposed**

⚠️ **SECURITY WARNING:** Your real Google OAuth credentials are visible in `.env.example`

**Never commit real credentials to git!**

The `.env.example` file should only have placeholders:
```env
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

✅ **Fixed:** I've already cleaned up `.env.example`

---

## ✅ CORRECTED .env FILE

Copy this to your `.env` and fill in the values:

```env
# ================================
# DATABASE
# ================================
DATABASE_URL="mysql://azham:DBAzham231@localhost:3306/affiliatedb"

# ================================
# JWT CONFIGURATION
# ================================
# Generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_ACCESS_SECRET="REPLACE_WITH_RANDOM_HEX_128_CHARS"
JWT_REFRESH_SECRET="REPLACE_WITH_DIFFERENT_RANDOM_HEX_128_CHARS"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# ================================
# OAUTH2 - GOOGLE (Affiliate members only)
# ================================
GOOGLE_CLIENT_ID="83408501731-2r9cg81o8nmp0d5k0mh2q37s3jc1j9ki.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
GOOGLE_CALLBACK_URL="http://localhost:3000/api/auth/google/callback"

# ================================
# OAUTH2 - FACEBOOK (Optional)
# ================================
FACEBOOK_APP_ID=""
FACEBOOK_APP_SECRET=""
FACEBOOK_CALLBACK_URL="http://localhost:3000/api/auth/facebook/callback"

# ================================
# APPLICATION
# ================================
NODE_ENV="development"
PORT="3000"
APP_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:5173"

# ================================
# SESSION
# ================================
SESSION_SECRET="REPLACE_WITH_RANDOM_HEX_64_CHARS"

# ================================
# PASSWORD RESET
# ================================
PASSWORD_RESET_EXPIRY="1h"
PASSWORD_RESET_URL="http://localhost:5173/reset-password"

# ================================
# EMAIL SERVICE
# ================================
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="azham@bytesforge.net"
SMTP_PASS="tled gxix jipx opjd"
EMAIL_FROM="noreply@yourplatform.com"

# ================================
# RATE LIMITING
# ================================
RATE_LIMIT_WINDOW_MS="900000"
RATE_LIMIT_MAX_REQUESTS="100"

# ================================
# ADMIN ACCOUNTS (for initial setup)
# ================================
# These are used by the seed-admin script
SUPER_ADMIN_EMAIL="admin@yourplatform.com"
SUPER_ADMIN_PASSWORD="ChangeThisPassword123!"
SUPER_ADMIN_PHONE="+60123456789"

AGENCY_ADMIN_EMAIL="agency@yourplatform.com"
AGENCY_ADMIN_PASSWORD="ChangeThisPassword456!"
AGENCY_ADMIN_PHONE="+60123456788"
```

---

## 🔐 Security Configuration Summary

### **OAuth Usage Policy**

✅ **Google/Facebook OAuth is for:**
- AFFILIATE_MEMBER (regular affiliates)
- End customers
- Public registration

❌ **Google/Facebook OAuth is NOT for:**
- SUPER_ADMIN
- AGENCY_ADMIN
- Any administrative accounts

### **Admin Account Creation**

**Method 1: Initial Setup Script** (Recommended)
```bash
npm run prisma:seed-admin
```

This creates:
- 1 SUPER_ADMIN account
- 1 AGENCY_ADMIN account

**Method 2: Super Admin Creates Others**
- Only SUPER_ADMIN can create AGENCY_ADMIN accounts
- Done through admin panel (email/password only)

**Method 3: Emergency**
- Direct database insert (development only)

---

## 📋 Action Items

### **Immediate (Before Running Server):**

1. **Generate JWT Secrets**
   ```bash
   node -e "console.log('ACCESS:', require('crypto').randomBytes(64).toString('hex'))"
   node -e "console.log('REFRESH:', require('crypto').randomBytes(64).toString('hex'))"
   node -e "console.log('SESSION:', require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Update .env**
   - Replace `JWT_ACCESS_SECRET` with first generated value
   - Replace `JWT_REFRESH_SECRET` with second generated value
   - Replace `SESSION_SECRET` with third generated value

3. **Set Admin Credentials**
   - Update `SUPER_ADMIN_EMAIL` to your admin email
   - Update `SUPER_ADMIN_PASSWORD` to a strong password
   - Update admin phone numbers

4. **Create Initial Admins**
   ```bash
   npm run prisma:seed-admin
   ```

### **Before Production:**

5. **Change Passwords**
   - Login and change all admin default passwords
   - Use password manager
   - Enable 2FA (future feature)

6. **Update URLs**
   ```env
   NODE_ENV="production"
   APP_URL="https://your-domain.com"
   FRONTEND_URL="https://app.your-domain.com"
   GOOGLE_CALLBACK_URL="https://your-domain.com/api/auth/google/callback"
   ```

7. **Secure Email**
   - Use dedicated SMTP service (SendGrid, AWS SES)
   - Use app-specific password for Gmail
   - Enable DKIM/SPF records

8. **Rate Limiting**
   - Adjust based on expected traffic
   - Consider Redis for distributed rate limiting

---

## 🔒 Security Checklist

- [ ] JWT secrets are cryptographically random (128+ chars)
- [ ] Access and refresh secrets are different
- [ ] No secrets committed to git
- [ ] `.env` is in `.gitignore`
- [ ] Admin credentials are strong
- [ ] OAuth is restricted to affiliate members
- [ ] Email service is configured
- [ ] HTTPS enabled in production
- [ ] Rate limiting configured
- [ ] Session secret is random

---

## 📁 File Security

```bash
# Verify .env is gitignored
git status

# Should NOT show .env
# Should show .env.example
```

**Files to commit:**
- ✅ `.env.example` (no real secrets)
- ✅ `.gitignore` (includes .env)

**Files to NEVER commit:**
- ❌ `.env` (contains real secrets)
- ❌ `/secret/` (Google OAuth JSON)

---

## 🚀 Quick Setup Commands

```bash
# 1. Install dependencies
npm install

# 2. Generate secrets and update .env
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 3. Create admin accounts
npm run prisma:seed-admin

# 4. Start server
npm run dev

# 5. Test health check
curl http://localhost:3000/health
```

---

## 📚 Related Documentation

- `md/13-Authentication-Implementation-Guide.md` - Complete auth guide
- `md/14-OAuth-Security-Configuration.md` - OAuth security
- `prisma/seed-admin.ts` - Admin creation script
- `AUTH-IMPLEMENTATION-PLAN.md` - Implementation steps

---

## ✅ After Fixes

Your `.env` should:
- ✅ Have strong, unique JWT secrets (128+ characters each)
- ✅ Include all required configuration variables
- ✅ Have admin setup credentials
- ✅ Be excluded from git
- ✅ Use secure OAuth configuration
- ✅ Have proper email setup

---

**Fix these issues before starting the server!** 🔐
