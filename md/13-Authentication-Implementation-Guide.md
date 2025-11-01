# Authentication Implementation Guide
## Multi-Strategy Authentication System

---

## Overview

Implement a flexible authentication system supporting:
- ✅ **Username/Password** (traditional)
- ✅ **Google OAuth2**
- ✅ **Facebook OAuth2**
- ✅ **Microsoft OAuth2**
- ✅ **JWT tokens** (access + refresh)
- ✅ **Session management**

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Client Application                      │
│  (React/Next.js PWA)                                    │
└────────────┬────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│               Authentication Routes                      │
│  - POST /auth/register                                  │
│  - POST /auth/login                                     │
│  - POST /auth/refresh                                   │
│  - POST /auth/logout                                    │
│  - GET  /auth/google                                    │
│  - GET  /auth/google/callback                           │
│  - GET  /auth/facebook                                  │
│  - GET  /auth/facebook/callback                         │
└────────────┬────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│            Authentication Middleware                     │
│  - Passport.js (OAuth2)                                 │
│  - JWT verification                                      │
│  - Session validation                                    │
└────────────┬────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│                  Prisma Database                         │
│  - User                                                  │
│  - UserProfile                                           │
│  - UserSession                                           │
│  - PasswordReset                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Required Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "passport": "^0.7.0",
    "passport-google-oauth20": "^2.0.0",
    "passport-facebook": "^3.0.0",
    "passport-local": "^1.0.0",
    "jsonwebtoken": "^9.0.2",
    "bcrypt": "^5.1.1",
    "express-validator": "^7.0.1",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@prisma/client": "^5.7.0"
  },
  "devDependencies": {
    "@types/passport": "^1.0.16",
    "@types/passport-google-oauth20": "^2.0.14",
    "@types/passport-facebook": "^3.0.3",
    "@types/passport-local": "^1.0.38",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/bcrypt": "^5.0.2",
    "@types/cookie-parser": "^1.4.6",
    "typescript": "^5.3.3"
  }
}
```

---

## Environment Variables

```env
# .env

# Database
DATABASE_URL="mysql://user:password@localhost:3306/affiliatedb"

# JWT Secrets
JWT_ACCESS_SECRET="your-super-secret-access-key-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# OAuth2 - Google
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3000/api/auth/google/callback"

# OAuth2 - Facebook
FACEBOOK_APP_ID="your-facebook-app-id"
FACEBOOK_APP_SECRET="your-facebook-app-secret"
FACEBOOK_CALLBACK_URL="http://localhost:3000/api/auth/facebook/callback"

# OAuth2 - Microsoft
MICROSOFT_CLIENT_ID="your-microsoft-client-id"
MICROSOFT_CLIENT_SECRET="your-microsoft-client-secret"
MICROSOFT_CALLBACK_URL="http://localhost:3000/api/auth/microsoft/callback"

# App
APP_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:5173"
NODE_ENV="development"

# Session
SESSION_SECRET="your-session-secret-change-in-production"

# Password Reset
PASSWORD_RESET_EXPIRY="1h"
PASSWORD_RESET_URL="http://localhost:5173/reset-password"
```

---

## Project Structure

```
src/
├── config/
│   ├── passport.config.ts          # Passport strategies
│   └── jwt.config.ts                # JWT utilities
├── middleware/
│   ├── auth.middleware.ts           # JWT verification
│   ├── validation.middleware.ts     # Input validation
│   └── error.middleware.ts          # Error handling
├── routes/
│   └── auth.routes.ts               # Auth endpoints
├── controllers/
│   ├── auth.controller.ts           # Auth logic
│   └── oauth.controller.ts          # OAuth callbacks
├── services/
│   ├── auth.service.ts              # Auth business logic
│   ├── token.service.ts             # JWT token management
│   ├── user.service.ts              # User operations
│   └── email.service.ts             # Email notifications
├── utils/
│   ├── password.util.ts             # Password hashing
│   ├── validators.ts                # Validation schemas
│   └── helpers.ts                   # Helper functions
├── types/
│   └── auth.types.ts                # TypeScript types
└── server.ts                        # Express app
```

---

## Implementation Steps

### **Step 1: JWT Configuration**

```typescript
// src/config/jwt.config.ts
import jwt from 'jsonwebtoken';
import { User } from '@prisma/client';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export const generateAccessToken = (user: User): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m'
  });
};

export const generateRefreshToken = (user: User): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d'
  });
};

export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as JWTPayload;
};

export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as JWTPayload;
};
```

---

### **Step 2: Passport Configuration**

```typescript
// src/config/passport.config.ts
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Local Strategy (Username/Password)
passport.use(
  new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password'
    },
    async (email, password, done) => {
      try {
        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() }
        });

        if (!user) {
          return done(null, false, { message: 'Invalid email or password' });
        }

        if (user.status !== 'ACTIVE') {
          return done(null, false, { message: 'Account is not active' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return done(null, false, { message: 'Invalid email or password' });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  )
);

// Google OAuth2 Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user exists
        let user = await prisma.user.findUnique({
          where: { email: profile.emails![0].value }
        });

        if (!user) {
          // Create new user
          user = await prisma.user.create({
            data: {
              email: profile.emails![0].value,
              password: '', // No password for OAuth users
              role: 'AFFILIATE_MEMBER',
              status: 'ACTIVE',
              profile: {
                create: {
                  firstName: profile.name?.givenName || '',
                  lastName: profile.name?.familyName || '',
                  avatarUrl: profile.photos?.[0]?.value
                }
              },
              referralCode: {
                create: {
                  code: `USER${Date.now()}`
                }
              }
            },
            include: { profile: true }
          });
        }

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    }
  )
);

// Facebook OAuth2 Strategy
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
        let user = await prisma.user.findUnique({
          where: { email: profile.emails![0].value }
        });

        if (!user) {
          user = await prisma.user.create({
            data: {
              email: profile.emails![0].value,
              password: '',
              role: 'AFFILIATE_MEMBER',
              status: 'ACTIVE',
              profile: {
                create: {
                  firstName: profile.name?.givenName || '',
                  lastName: profile.name?.familyName || '',
                  avatarUrl: profile.photos?.[0]?.value
                }
              },
              referralCode: {
                create: {
                  code: `USER${Date.now()}`
                }
              }
            }
          });
        }

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    }
  )
);

export default passport;
```

---

### **Step 3: Auth Middleware**

```typescript
// src/middleware/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../config/jwt.config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'No token provided' }
      });
    }

    const token = authHeader.substring(7);

    const decoded = verifyAccessToken(token);

    // Verify user exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Invalid or inactive user' }
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Invalid token' }
    });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' }
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions'
        }
      });
    }

    next();
  };
};
```

---

### **Step 4: Auth Controller**

```typescript
// src/controllers/auth.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from '../config/jwt.config';

const prisma = new PrismaClient();

export class AuthController {
  // Register new user
  async register(req: Request, res: Response) {
    try {
      const { email, password, phone, firstName, lastName, referralCode } = req.body;

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: { code: 'USER_EXISTS', message: 'Email already registered' }
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Find referrer if code provided
      let referrerId: string | undefined;
      if (referralCode) {
        const referralCodeRecord = await prisma.referralCode.findUnique({
          where: { code: referralCode }
        });
        referrerId = referralCodeRecord?.userId;
      }

      // Create user
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          phone: phone,
          password: hashedPassword,
          role: 'AFFILIATE_MEMBER',
          status: 'PENDING_VERIFICATION',
          referredById: referrerId,
          profile: {
            create: {
              firstName,
              lastName
            }
          },
          referralCode: {
            create: {
              code: `${firstName.toUpperCase()}${Date.now()}`
            }
          }
        },
        include: {
          profile: true,
          referralCode: true
        }
      });

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      // Save session
      await prisma.userSession.create({
        data: {
          userId: user.id,
          token: accessToken,
          refreshToken: refreshToken,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'] || '',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 min
        }
      });

      return res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            profile: user.profile,
            referralCode: user.referralCode?.code
          },
          accessToken,
          refreshToken
        },
        message: 'Registration successful'
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: 'Registration failed' }
      });
    }
  }

  // Login
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: { profile: true, referralCode: true }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' }
        });
      }

      if (user.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          error: { code: 'ACCOUNT_INACTIVE', message: 'Account is not active' }
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' }
        });
      }

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      // Save session
      await prisma.userSession.create({
        data: {
          userId: user.id,
          token: accessToken,
          refreshToken: refreshToken,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'] || '',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000)
        }
      });

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            profile: user.profile,
            referralCode: user.referralCode?.code
          },
          accessToken,
          refreshToken
        },
        message: 'Login successful'
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: 'Login failed' }
      });
    }
  }

  // Refresh token
  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: { code: 'NO_TOKEN', message: 'Refresh token required' }
        });
      }

      const decoded = verifyRefreshToken(refreshToken);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId }
      });

      if (!user || user.status !== 'ACTIVE') {
        return res.status(401).json({
          success: false,
          error: { code: 'INVALID_TOKEN', message: 'Invalid refresh token' }
        });
      }

      // Verify session exists
      const session = await prisma.userSession.findFirst({
        where: {
          userId: user.id,
          refreshToken: refreshToken
        }
      });

      if (!session) {
        return res.status(401).json({
          success: false,
          error: { code: 'SESSION_NOT_FOUND', message: 'Session not found' }
        });
      }

      // Generate new tokens
      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken(user);

      // Update session
      await prisma.userSession.update({
        where: { id: session.id },
        data: {
          token: newAccessToken,
          refreshToken: newRefreshToken,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000)
        }
      });

      return res.json({
        success: true,
        data: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken
        },
        message: 'Token refreshed'
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid refresh token' }
      });
    }
  }

  // Logout
  async logout(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);

        // Delete session
        await prisma.userSession.deleteMany({
          where: { token }
        });
      }

      return res.json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: 'Logout failed' }
      });
    }
  }
}
```

---

## API Endpoints

### **Authentication Routes**

```typescript
// src/routes/auth.routes.ts
import express from 'express';
import passport from 'passport';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = express.Router();
const authController = new AuthController();

// Traditional auth
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authenticate, authController.logout);

// Google OAuth
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false }),
  async (req, res) => {
    // Generate tokens and redirect
    const user = req.user as any;
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${accessToken}&refresh=${refreshToken}`);
  }
);

// Facebook OAuth
router.get(
  '/facebook',
  passport.authenticate('facebook', { scope: ['email'] })
);

router.get(
  '/facebook/callback',
  passport.authenticate('facebook', { session: false }),
  async (req, res) => {
    const user = req.user as any;
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${accessToken}&refresh=${refreshToken}`);
  }
);

export default router;
```

---

## Next Steps Checklist

- [ ] Install dependencies
- [ ] Set up environment variables
- [ ] Configure Google OAuth credentials
- [ ] Configure Facebook OAuth credentials
- [ ] Implement auth routes
- [ ] Implement JWT middleware
- [ ] Add email verification
- [ ] Add password reset flow
- [ ] Add rate limiting
- [ ] Add CSRF protection
- [ ] Add security headers
- [ ] Write tests

---

## Security Best Practices

✅ **Password Security:**
- Minimum 8 characters
- Hashed with bcrypt (12 rounds)
- Never log passwords

✅ **Token Security:**
- Short-lived access tokens (15 min)
- Long-lived refresh tokens (7 days)
- Store refresh tokens securely
- Rotate refresh tokens

✅ **Session Security:**
- Track user sessions
- IP and user agent validation
- Logout invalidates sessions
- Session expiry

✅ **OAuth Security:**
- Validate OAuth state
- Verify email from providers
- Handle OAuth errors
- Link existing accounts

---

**Ready to implement! Next: Set up Express server and routes.** 🚀
