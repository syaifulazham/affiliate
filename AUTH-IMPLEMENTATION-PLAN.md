# Authentication Implementation Plan
## Step-by-Step Guide to Build the Auth System

---

## ✅ Prerequisites Complete

- [x] Database initialized (MySQL + Prisma)
- [x] User models created
- [x] Prisma Client generated
- [x] Package.json updated with dependencies

---

## 📋 Implementation Steps

### **Phase 1: Setup & Configuration** (30 mins)

#### Step 1: Install Dependencies
```bash
cd /Users/azham/a-job/repo/affiliate
npm install
```

**Packages being installed:**
- ✅ `passport` - Authentication middleware
- ✅ `passport-google-oauth20` - Google OAuth
- ✅ `passport-facebook` - Facebook OAuth
- ✅ `passport-local` - Username/Password
- ✅ `express-validator` - Input validation
- ✅ `cookie-parser` - Cookie handling
- ✅ `helmet` - Security headers
- ✅ `express-rate-limit` - Rate limiting

#### Step 2: Configure Environment
```bash
# Copy example to .env (already exists, just add new vars)
# Add OAuth credentials when ready
```

**Required env variables:**
- `JWT_ACCESS_SECRET` - Generate random string
- `JWT_REFRESH_SECRET` - Generate random string
- `GOOGLE_CLIENT_ID` - From Google Console
- `GOOGLE_CLIENT_SECRET` - From Google Console
- `FACEBOOK_APP_ID` - From Facebook Developers
- `FACEBOOK_APP_SECRET` - From Facebook Developers

---

### **Phase 2: Create Project Structure** (15 mins)

#### Step 3: Create Directories
```bash
mkdir -p src/{config,middleware,routes,controllers,services,utils,types}
```

#### Step 4: Create Base Files
```bash
touch src/server.ts
touch src/config/{passport.config.ts,jwt.config.ts}
touch src/middleware/{auth.middleware.ts,validation.middleware.ts}
touch src/routes/auth.routes.ts
touch src/controllers/auth.controller.ts
touch src/services/{auth.service.ts,token.service.ts}
touch src/utils/{password.util.ts,validators.ts}
touch src/types/auth.types.ts
```

---

### **Phase 3: Implement Core Files** (2-3 hours)

#### Step 5: JWT Configuration (`src/config/jwt.config.ts`)

Create functions for:
- ✅ `generateAccessToken()` - Create 15-min access token
- ✅ `generateRefreshToken()` - Create 7-day refresh token
- ✅ `verifyAccessToken()` - Verify and decode access token
- ✅ `verifyRefreshToken()` - Verify and decode refresh token

**Code:** See `md/13-Authentication-Implementation-Guide.md` Step 1

#### Step 6: Passport Configuration (`src/config/passport.config.ts`)

Implement strategies:
- ✅ **LocalStrategy** - Email/password authentication
- ✅ **GoogleStrategy** - Google OAuth2
- ✅ **FacebookStrategy** - Facebook OAuth2

**Code:** See `md/13-Authentication-Implementation-Guide.md` Step 2

#### Step 7: Auth Middleware (`src/middleware/auth.middleware.ts`)

Create middleware:
- ✅ `authenticate()` - Verify JWT token
- ✅ `authorize()` - Check user roles

**Code:** See `md/13-Authentication-Implementation-Guide.md` Step 3

#### Step 8: Auth Controller (`src/controllers/auth.controller.ts`)

Implement endpoints:
- ✅ `register()` - User registration
- ✅ `login()` - User login
- ✅ `refresh()` - Token refresh
- ✅ `logout()` - User logout

**Code:** See `md/13-Authentication-Implementation-Guide.md` Step 4

#### Step 9: Auth Routes (`src/routes/auth.routes.ts`)

Define routes:
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/google`
- `GET /auth/google/callback`
- `GET /auth/facebook`
- `GET /auth/facebook/callback`

**Code:** See `md/13-Authentication-Implementation-Guide.md` API Endpoints

#### Step 10: Express Server (`src/server.ts`)

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import passport from './config/passport.config';
import authRoutes from './routes/auth.routes';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/auth', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Passport
app.use(passport.initialize());

// Routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
```

---

### **Phase 4: OAuth Setup** (30-60 mins)

#### Step 11: Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials:
   - **Application type:** Web application
   - **Authorized redirect URIs:** `http://localhost:3000/api/auth/google/callback`
5. Copy Client ID and Client Secret to `.env`

#### Step 12: Facebook OAuth Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create new app or select existing
3. Add Facebook Login product
4. Configure OAuth redirect URIs:
   - **Valid OAuth Redirect URIs:** `http://localhost:3000/api/auth/facebook/callback`
5. Copy App ID and App Secret to `.env`

---

### **Phase 5: Testing** (1 hour)

#### Step 13: Test Traditional Auth

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "phone": "+60123456789",
    "firstName": "Test",
    "lastName": "User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Refresh token
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your-refresh-token"
  }'
```

#### Step 14: Test OAuth

```bash
# Google OAuth - Open in browser
http://localhost:3000/api/auth/google

# Facebook OAuth - Open in browser
http://localhost:3000/api/auth/facebook
```

#### Step 15: Test Protected Routes

```bash
# Example: Get user profile (protected)
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer your-access-token"
```

---

### **Phase 6: Additional Features** (Optional)

#### Step 16: Email Verification

- Send verification email on registration
- Create verify email endpoint
- Update user status after verification

#### Step 17: Password Reset

- Request password reset endpoint
- Send reset email with token
- Reset password with token endpoint

#### Step 18: Two-Factor Authentication (2FA)

- Generate TOTP secret
- Verify TOTP code
- Enable/disable 2FA

---

## 🔐 Security Checklist

Before going to production:

- [ ] Change all secrets in `.env` to production values
- [ ] Use strong JWT secrets (32+ characters, random)
- [ ] Enable HTTPS in production
- [ ] Set secure cookie flags
- [ ] Implement CSRF protection
- [ ] Add rate limiting on all auth endpoints
- [ ] Log authentication attempts
- [ ] Implement account lockout after failed attempts
- [ ] Add IP whitelisting for admin accounts
- [ ] Enable security headers (helmet)
- [ ] Validate all inputs
- [ ] Sanitize database queries
- [ ] Use environment-specific OAuth URLs
- [ ] Implement refresh token rotation
- [ ] Add session timeout
- [ ] Enable audit logging

---

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "role": "AFFILIATE_MEMBER"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  },
  "message": "Login successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

---

## 🧪 Testing Tools

**Recommended:**
- **Postman** - API testing
- **Insomnia** - API testing alternative
- **Thunder Client** - VS Code extension
- **Jest** - Unit testing
- **Supertest** - API integration testing

---

## 📚 Documentation References

- **Main Guide:** `md/13-Authentication-Implementation-Guide.md`
- **JWT Docs:** https://jwt.io/
- **Passport Docs:** https://www.passportjs.org/
- **Google OAuth:** https://developers.google.com/identity/protocols/oauth2
- **Facebook OAuth:** https://developers.facebook.com/docs/facebook-login

---

## 🎯 Timeline Estimate

| Phase | Duration | Status |
|-------|----------|--------|
| Setup & Configuration | 30 mins | ⏳ Pending |
| Project Structure | 15 mins | ⏳ Pending |
| Core Implementation | 2-3 hours | ⏳ Pending |
| OAuth Setup | 30-60 mins | ⏳ Pending |
| Testing | 1 hour | ⏳ Pending |
| **Total** | **5-6 hours** | ⏳ Pending |

---

## 🚀 Quick Start Commands

```bash
# 1. Install dependencies
npm install

# 2. Update .env with OAuth credentials

# 3. Start dev server
npm run dev

# 4. Test endpoints
curl http://localhost:3000/health

# 5. Open Prisma Studio to view sessions
npm run prisma:studio
```

---

## ✅ Completion Checklist

- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Google OAuth credentials obtained
- [ ] Facebook OAuth credentials obtained
- [ ] JWT utilities implemented
- [ ] Passport strategies configured
- [ ] Auth middleware created
- [ ] Auth controller implemented
- [ ] Auth routes defined
- [ ] Express server configured
- [ ] Traditional auth tested
- [ ] Google OAuth tested
- [ ] Facebook OAuth tested
- [ ] Protected routes tested
- [ ] Documentation updated

---

**Ready to start implementation! Begin with Phase 1.** 🚀
