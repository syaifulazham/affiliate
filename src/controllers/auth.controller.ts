import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../config/jwt.config';

const prisma = new PrismaClient();

// Generate unique referral code
function generateReferralCode(firstName: string, lastName: string): string {
  const prefix = (firstName.substring(0, 2) + lastName.substring(0, 2)).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return prefix + random;
}

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { email, password, referralCode, marketingConsent } = req.body;

      // Validate required fields - simplified!
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_FIELDS',
            message: 'Email and password are required'
          }
        });
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'USER_EXISTS',
            message: 'A user with this email already exists'
          }
        });
      }

      // Validate referral code if provided
      let referrerUserId = null;
      if (referralCode) {
        const referrer = await prisma.referralCode.findUnique({
          where: { code: referralCode }
        });

        if (!referrer) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_REFERRAL_CODE',
              message: 'Invalid referral code'
            }
          });
        }

        referrerUserId = referrer.userId;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Generate unique referral code for new user
      const emailPrefix = email.split('@')[0].substring(0, 4).toUpperCase();
      let newReferralCode = emailPrefix + Math.random().toString(36).substring(2, 8).toUpperCase();
      
      // Ensure uniqueness
      let codeExists = await prisma.referralCode.findUnique({
        where: { code: newReferralCode }
      });
      
      while (codeExists) {
        newReferralCode = emailPrefix + Math.random().toString(36).substring(2, 8).toUpperCase();
        codeExists = await prisma.referralCode.findUnique({
          where: { code: newReferralCode }
        });
      }

      // Create user with minimal profile (can be completed later)
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          phone: '+60000000000', // Placeholder - user can update in profile
          password: hashedPassword,
          role: 'AFFILIATE_MEMBER',
          status: 'PENDING_VERIFICATION',
          referredById: referrerUserId,
          profile: {
            create: {
              firstName: 'User',
              lastName: 'Profile',
              identificationType: 'NRIC',
              identificationNo: 'PENDING',
              address1: 'PENDING',
              city: 'PENDING',
              state: 'WP_KUALA_LUMPUR',
              postcode: '00000',
              country: 'Malaysia'
            }
          },
          referralCode: {
            create: {
              code: newReferralCode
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

      return res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            status: user.status,
            profile: user.profile,
            referralCode: user.referralCode?.code
          },
          accessToken,
          refreshToken
        },
        message: 'Account created successfully! Please complete your profile to start earning.'
      });
    } catch (error) {
      console.error('❌ Registration error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred during registration'
        }
      });
    }
  }
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_CREDENTIALS',
            message: 'Email and password are required'
          }
        });
      }

      // Find user
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: { profile: true, referralCode: true }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password'
          }
        });
      }

      // Check if user is active (allow PENDING_VERIFICATION to login but redirect to profile completion)
      if (user.status === 'SUSPENDED' || user.status === 'INACTIVE') {
        return res.status(403).json({
          success: false,
          error: {
            code: 'ACCOUNT_INACTIVE',
            message: 'Your account has been suspended. Please contact support.'
          }
        });
      }

      // Verify password
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password'
          }
        });
      }

      // Update last login time
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() }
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
          ipAddress: req.ip || '',
          userAgent: req.headers['user-agent'] || '',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 min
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
    } catch (error: any) {
      console.error('❌ Login error:', error);
      console.error('Error stack:', error.stack);
      console.error('Error message:', error.message);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: error.message || 'An error occurred during login'
        }
      });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        await prisma.userSession.deleteMany({
          where: { token }
        });
      }

      return res.json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      console.error('Logout error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred during logout'
        }
      });
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'NO_TOKEN',
            message: 'Refresh token required'
          }
        });
      }

      // Verify refresh token
      let decoded: any;
      try {
        decoded = verifyRefreshToken(refreshToken);
      } catch (error) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'INVALID_TOKEN',
            message: 'Invalid or expired refresh token'
          }
        });
      }

      // Find user session
      const session = await prisma.userSession.findFirst({
        where: {
          refreshToken,
          userId: decoded.userId
        },
        include: {
          user: {
            include: {
              profile: true,
              referralCode: true
            }
          }
        }
      });

      if (!session) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Session not found'
          }
        });
      }

      // Generate new tokens
      const newAccessToken = generateAccessToken(session.user);
      const newRefreshToken = generateRefreshToken(session.user);

      // Update session
      await prisma.userSession.update({
        where: { id: session.id },
        data: {
          token: newAccessToken,
          refreshToken: newRefreshToken,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 min
        }
      });

      return res.json({
        success: true,
        data: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken
        }
      });
    } catch (error: any) {
      console.error('❌ Refresh token error:', error);
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid refresh token'
        }
      });
    }
  }
}

export const authController = new AuthController();
