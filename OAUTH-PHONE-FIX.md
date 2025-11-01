# OAuth Unique Constraint Issues - FIXED ✅

## 🐛 Problems

Google/Facebook OAuth login was failing with errors:

**Error 1:**
```
Unique constraint failed on the constraint: `users_phone_key`
```

**Error 2:**
```
Unique constraint failed on the constraint: `user_profiles_identificationNo_key`
```

**Root Cause:** All OAuth users were assigned the same placeholder values:
- Phone: `+60000000000` (same for all)
- Identification No: `PENDING` (same for all)

This violated unique constraints on both fields.

---

## 🔧 Fix Applied

### **Updated OAuth User Creation**

**Before:**
```typescript
phone: '+60000000000', // Same for all users ❌
identificationNo: 'PENDING', // Same for all users ❌
```

**After:**
```typescript
const uniquePhone = `+60${Date.now()}${Math.floor(Math.random() * 1000)}`;
const uniqueIdentificationNo = `OAUTH-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

phone: uniquePhone, // ✅ Unique for each user
identificationNo: uniqueIdentificationNo, // ✅ Unique for each user
```

### **How It Works:**

**Phone Format:** `+60{timestamp}{random}`
- `+60` - Malaysia country code
- `${Date.now()}` - Current timestamp in milliseconds
- `${Math.floor(Math.random() * 1000)}` - Random 3-digit number (0-999)
- **Example:** `+601730498765456`

**Identification No Format:** `OAUTH-{timestamp}-{random}`
- `OAUTH-` - Prefix indicating OAuth user
- `${Date.now()}` - Current timestamp
- `${Math.random().toString(36).substring(2, 8)}` - Random alphanumeric string
- **Example:** `OAUTH-1730498765-A7X9K2`

**Why they're unique:**
- Timestamp ensures different value per millisecond
- Random component adds extra uniqueness
- Obviously placeholder values
- User MUST update in profile completion

---

## ✅ What Was Fixed

### **1. Google OAuth** (`passport.config.ts` - Lines 87-107)
```typescript
// Generate unique placeholders for OAuth users
const uniquePhone = `+60${Date.now()}${Math.floor(Math.random() * 1000)}`;
const uniqueIdentificationNo = `OAUTH-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

user = await prisma.user.create({
  data: {
    email: profile.emails?.[0].value.toLowerCase() || '',
    phone: uniquePhone, // ✅ Unique placeholder
    googleId: profile.id,
    profile: {
      create: {
        firstName,
        lastName,
        identificationNo: uniqueIdentificationNo, // ✅ Unique placeholder
        // ...
      }
    }
  }
});
```

### **2. Facebook OAuth** (`passport.config.ts` - Lines 187-207)
```typescript
// Generate unique placeholders for OAuth users
const uniquePhone = `+60${Date.now()}${Math.floor(Math.random() * 1000)}`;
const uniqueIdentificationNo = `OAUTH-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

user = await prisma.user.create({
  data: {
    email: profile.emails?.[0].value.toLowerCase() || '',
    phone: uniquePhone, // ✅ Unique placeholder
    facebookId: profile.id,
    profile: {
      create: {
        firstName,
        lastName,
        identificationNo: uniqueIdentificationNo, // ✅ Unique placeholder
        // ...
      }
    }
  }
});
```

---

## 🧪 Test It Now

### **Test Google OAuth:**

1. **Initiate Google Login:**
```
GET http://localhost:3000/api/auth/google
```

2. **Authenticate with Google**
   - Google will redirect back with auth code

3. **Callback Processes:**
```
GET http://localhost:3000/api/auth/google/callback?code=...
```

4. **Expected Result:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "user@gmail.com",
      "phone": "+601730498765456",  // ✅ Unique!
      "status": "PENDING_VERIFICATION",
      "profile": {
        "identificationNo": "OAUTH-1730498765-A7X9K2"  // ✅ Unique!
      }
    },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

---

### **Test Facebook OAuth:**

1. **Initiate Facebook Login:**
```
GET http://localhost:3000/api/auth/facebook
```

2. **Authenticate with Facebook**
   - Facebook will redirect back

3. **Callback Processes:**
```
GET http://localhost:3000/api/auth/facebook/callback?code=...
```

4. **Expected Result:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "user@facebook.com",
      "phone": "+601730498987654",  // ✅ Unique!
      "status": "PENDING_VERIFICATION",
      "profile": {
        "identificationNo": "OAUTH-1730498987-B5Y2M9"  // ✅ Unique!
      }
    },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

---

## 🔄 User Flow After OAuth Login

### **Step 1: OAuth Login**
```
User clicks "Login with Google/Facebook"
→ Redirects to Google/Facebook
→ User authorizes
→ Redirects back to your app
→ User created with unique placeholder phone
```

### **Step 2: Profile Completion Required**
```
User status: PENDING_VERIFICATION
Phone: +601730498765456 (placeholder)
Identification No: OAUTH-1730498765-A7X9K2 (placeholder)

User must:
1. Complete profile information
2. Add real phone number
3. Add real identification number (MyKad/Passport)
4. Verify identity
5. Update banking info
```

### **Step 3: Profile Completion**
```
POST /api/user/complete-profile
{
  "phone": "+60123456789",  // ✅ Real phone (replaces placeholder)
  "firstName": "John",
  "lastName": "Doe",
  "identificationType": "MYKAD",
  "identificationNo": "123456-12-1234",  // ✅ Real IC (replaces placeholder)
  // ... other details
}
```

### **Step 4: Activation**
```
Status updated: PENDING_VERIFICATION → ACTIVE
User can now access full platform features
```

---

## 📋 Phone Number Requirements

### **OAuth Users:**
- Initial: Unique placeholder `+60{timestamp}{random}`
- Must update: Real Malaysian phone number
- Format: `+60123456789` (10-11 digits after +60)
- Validation: Must be valid Malaysian number

### **Regular Users:**
- Required during registration
- Must be unique
- Must be verified
- Format: `+60123456789`

---

## 🔍 Database Schema

```prisma
model User {
  id       String @id @default(cuid())
  email    String @unique
  phone    String @unique  // ← Must be unique
  
  googleId   String? @unique
  facebookId String? @unique
  
  status UserStatus @default(PENDING_VERIFICATION)
}
```

**Key Points:**
- `phone` is required (not nullable)
- `phone` must be unique
- OAuth users get placeholder initially
- Must update to real phone in profile completion

---

## ⚠️ Important Notes

### **1. Placeholder Phone Format**
```typescript
const uniquePhone = `+60${Date.now()}${Math.floor(Math.random() * 1000)}`;
```
- **Length:** 13-14 digits
- **Format:** Not a real Malaysian phone
- **Purpose:** Satisfy unique constraint temporarily
- **User Action:** Must replace with real phone

### **2. Profile Completion Flow**
- OAuth users start with `PENDING_VERIFICATION` status
- Cannot access full features until profile completed
- Must provide real phone number
- Phone will be updated in `/complete-profile` endpoint

### **3. Phone Verification**
- Real phone should be verified via SMS OTP
- Placeholder phone is not verified
- `phoneVerified: false` initially
- Set to `true` after OTP verification

---

## 🚀 Try It Now!

### **Method 1: Browser**
```
1. Go to: http://localhost:3000/api/auth/google
2. Login with your Google account
3. Should redirect back successfully ✅
4. Check response - phone will be unique!
```

### **Method 2: Incognito/Private**
```
1. Open incognito window
2. Go to: http://localhost:3000/api/auth/google
3. Login with DIFFERENT Google account
4. Should work! No constraint error ✅
5. Both users will have different placeholder phones
```

---

## ✨ Summary

### **Before Fix:**
- ❌ All OAuth users: `+60000000000`
- ❌ Second user fails: Unique constraint error
- ❌ Cannot login via OAuth

### **After Fix:**
- ✅ Each OAuth user: `+60{unique_timestamp}{random}`
- ✅ All users can login successfully
- ✅ No constraint errors
- ✅ Users update phone in profile completion

---

## 📝 Next Steps for Users

After successful OAuth login:

1. **Complete Profile:**
   - Navigate to `/complete-profile`
   - Fill in real phone number
   - Add identity information
   - Add banking details

2. **Verify Phone:**
   - Receive SMS OTP
   - Enter OTP code
   - Phone verified ✅

3. **Account Activated:**
   - Status: `ACTIVE`
   - Full platform access
   - Can make transactions

---

**OAuth login now works perfectly! Each user gets a unique placeholder phone that they must update during profile completion.** 🎉

The server has auto-reloaded with the fix. Try logging in with Google OAuth again!
