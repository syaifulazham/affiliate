import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class DashboardController {
  // Get dashboard statistics
  async getDashboardStats(req: Request, res: Response) {
    try {
      // Count total users
      const totalUsers = await prisma.user.count().catch(() => 0);

      // Count active products
      const activeProducts = await prisma.product.count({
        where: { status: 'ACTIVE' }
      }).catch(() => 0);

      // Count total products (for comparison)
      const totalProducts = await prisma.product.count().catch(() => 0);

      // Calculate total commissions (sum of all commission amounts)
      let totalCommissions = 0;
      try {
        const commissionsData = await prisma.commission.aggregate({
          _sum: {
            amount: true
          },
          where: {
            status: 'APPROVED'
          }
        });
        totalCommissions = commissionsData._sum.amount || 0;
      } catch (error) {
        console.warn('Commission table might not exist or is empty:', error);
      }

      // Calculate total revenue from transactions
      let totalRevenue = 0;
      try {
        const revenueData = await prisma.transaction.aggregate({
          _sum: {
            amount: true
          },
          where: {
            status: 'COMPLETED'
          }
        });
        totalRevenue = revenueData._sum.amount || 0;
      } catch (error) {
        console.warn('Transaction table might not exist or is empty:', error);
      }

      // Get user growth (users registered in last 30 days vs previous 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

      const usersLast30Days = await prisma.user.count({
        where: {
          createdAt: {
            gte: thirtyDaysAgo
          }
        }
      }).catch(() => 0);

      const usersPrevious30Days = await prisma.user.count({
        where: {
          createdAt: {
            gte: sixtyDaysAgo,
            lt: thirtyDaysAgo
          }
        }
      }).catch(() => 0);

      const userGrowthPercentage = usersPrevious30Days > 0 
        ? ((usersLast30Days - usersPrevious30Days) / usersPrevious30Days * 100).toFixed(1)
        : usersLast30Days > 0 ? '100.0' : '0.0';

      return res.json({
        success: true,
        data: {
          totalUsers,
          activeProducts,
          totalProducts,
          totalCommissions,
          totalRevenue,
          trends: {
            userGrowth: {
              current: usersLast30Days,
              previous: usersPrevious30Days,
              percentage: userGrowthPercentage,
              isPositive: usersLast30Days >= usersPrevious30Days
            }
          }
        }
      });
    } catch (error: any) {
      console.error('❌ Get dashboard stats error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching dashboard statistics'
        }
      });
    }
  }

  // Get recent activity
  async getRecentActivity(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;

      // Get recent users
      const recentUsers = await prisma.user.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: {
          profile: true
        }
      }).catch(() => []);

      // Get recent commissions
      let recentCommissions: any[] = [];
      try {
        recentCommissions = await prisma.commission.findMany({
          take: 3,
          orderBy: { createdAt: 'desc' },
          where: {
            status: 'APPROVED'
          },
          include: {
            user: {
              include: {
                profile: true
              }
            },
            transaction: true
          }
        });
      } catch (error) {
        console.warn('Could not fetch commissions:', error);
      }

      // Get recent product updates
      const recentProducts = await prisma.product.findMany({
        take: 3,
        orderBy: { updatedAt: 'desc' }
      }).catch(() => []);

      // Combine and format activities
      const activities = [];

      // Add user registrations
      for (const user of recentUsers) {
        activities.push({
          type: 'user_registered',
          title: 'New user registered',
          description: `${user.profile?.firstName || user.username} joined as affiliate member`,
          time: user.createdAt,
          relativeTime: getRelativeTime(user.createdAt)
        });
      }

      // Add commission approvals
      for (const commission of recentCommissions) {
        activities.push({
          type: 'commission_approved',
          title: 'Commission approved',
          description: `RM ${commission.amount.toFixed(2)} commission for Transaction #${commission.transactionId.slice(-8)}`,
          time: commission.createdAt,
          relativeTime: getRelativeTime(commission.createdAt)
        });
      }

      // Add product updates
      for (const product of recentProducts) {
        activities.push({
          type: 'product_updated',
          title: 'Product updated',
          description: `${product.name} - updated recently`,
          time: product.updatedAt,
          relativeTime: getRelativeTime(product.updatedAt)
        });
      }

      // Sort by time and limit
      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      const limitedActivities = activities.slice(0, limit);

      return res.json({
        success: true,
        data: limitedActivities
      });
    } catch (error: any) {
      console.error('❌ Get recent activity error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching recent activity'
        }
      });
    }
  }
}

// Helper function to get relative time
function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return new Date(date).toLocaleDateString();
}

export const dashboardController = new DashboardController();
