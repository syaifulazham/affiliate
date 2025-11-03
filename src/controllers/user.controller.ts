import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class UserController {
  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId; // From JWT middleware

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          profile: true,
          referralCode: true
        }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
      }

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status
          },
          profile: user.profile,
          referralCode: user.referralCode?.code
        }
      });
    } catch (error) {
      console.error('❌ Get profile error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching profile'
        }
      });
    }
  }

  async completeProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { profile, phone, banking } = req.body;

      // Update user phone if provided
      if (phone && phone !== '+60000000000') {
        await prisma.user.update({
          where: { id: userId },
          data: { phone }
        });
      }

      // Update profile
      await prisma.userProfile.update({
        where: { userId },
        data: {
          firstName: profile.firstName,
          lastName: profile.lastName,
          dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth) : null,
          gender: profile.gender,
          identificationType: profile.identificationType,
          identificationNo: profile.identificationNo,
          address1: profile.address1,
          address2: profile.address2,
          city: profile.city,
          postcode: profile.postcode,
          state: profile.state,
          country: profile.country
        }
      });

      // Create or update banking info
      if (banking) {
        const existingBanking = await prisma.bankingInfo.findUnique({
          where: { userId }
        });

        if (existingBanking) {
          await prisma.bankingInfo.update({
            where: { userId },
            data: {
              bankName: banking.bankName,
              accountNumber: banking.accountNumber,
              accountHolderName: banking.accountHolderName
            }
          });
        } else {
          await prisma.bankingInfo.create({
            data: {
              userId,
              bankName: banking.bankName,
              accountNumber: banking.accountNumber,
              accountHolderName: banking.accountHolderName
            }
          });
        }
      }

      // Update user status to ACTIVE if all required fields are filled
      await prisma.user.update({
        where: { id: userId },
        data: { status: 'ACTIVE' }
      });

      return res.json({
        success: true,
        message: 'Profile completed successfully'
      });
    } catch (error) {
      console.error('❌ Complete profile error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while updating profile'
        }
      });
    }
  }

  async getDashboardStats(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;

      // Get referral count
      const referralCount = await prisma.user.count({
        where: { referredById: userId }
      });

      // Get total clicks
      const totalClicks = await prisma.referralClick.count({
        where: { userId }
      });

      // Get total commissions
      const commissions = await prisma.commission.aggregate({
        where: { userId },
        _sum: { amount: true }
      });

      // Get conversion rate
      const conversionRate = totalClicks > 0 
        ? ((referralCount / totalClicks) * 100).toFixed(2)
        : 0;

      return res.json({
        success: true,
        data: {
          totalReferrals: referralCount,
          totalClicks,
          totalEarnings: commissions._sum.amount || 0,
          conversionRate: parseFloat(conversionRate.toString())
        }
      });
    } catch (error) {
      console.error('❌ Get dashboard stats error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching stats'
        }
      });
    }
  }

  async getProducts(req: Request, res: Response) {
    try {
      const { category, principalId, search } = req.query;

      const products = await prisma.product.findMany({
        where: {
          status: 'ACTIVE',
          ...(category && { category: category as string }),
          ...(principalId && { principalId: principalId as string }),
          ...(search && {
            OR: [
              { name: { contains: search as string } },
              { description: { contains: search as string } }
            ]
          })
        },
        include: {
          principal: {
            select: {
              id: true,
              name: true,
              code: true
            }
          },
          commissionRates: {
            where: {
              isActive: true,
              tierLevel: 0  // Get T0 (selling member tier)
            },
            select: {
              tierLevel: true,
              ratePercentage: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('❌ Get products error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching products'
        }
      });
    }
  }

  async getPrincipals(req: Request, res: Response) {
    try {
      const principals = await prisma.principal.findMany({
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          name: true,
          code: true
        },
        orderBy: { name: 'asc' }
      });

      return res.json({
        success: true,
        data: principals
      });
    } catch (error) {
      console.error('❌ Get principals error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching principals'
        }
      });
    }
  }
}

export const userController = new UserController();
