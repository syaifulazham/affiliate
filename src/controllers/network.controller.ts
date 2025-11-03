import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class NetworkController {
  // Get user's upline (sponsor/referrer)
  async getUpline(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          referredBy: {
            include: {
              profile: true,
              referralCode: true
            }
          }
        }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: { code: 'USER_NOT_FOUND', message: 'User not found' }
        });
      }

      // Build upline chain (user -> sponsor -> sponsor's sponsor -> ...)
      const uplineChain = [];
      let currentUser = user;

      while (currentUser.referredBy) {
        uplineChain.push({
          id: currentUser.referredBy.id,
          email: currentUser.referredBy.email,
          phone: currentUser.referredBy.phone,
          role: currentUser.referredBy.role,
          status: currentUser.referredBy.status,
          profile: currentUser.referredBy.profile,
          referralCode: currentUser.referredBy.referralCode?.code,
          joinedAt: currentUser.referredBy.createdAt
        });

        // Fetch next upline
        currentUser = await prisma.user.findUnique({
          where: { id: currentUser.referredBy.id },
          include: {
            referredBy: {
              include: {
                profile: true,
                referralCode: true
              }
            }
          }
        }) as any;

        // Prevent infinite loop (safety check)
        if (uplineChain.length > 50) break;
      }

      return res.json({
        success: true,
        data: {
          directSponsor: uplineChain[0] || null,
          uplineChain,
          uplineCount: uplineChain.length
        }
      });
    } catch (error: any) {
      console.error('❌ Get upline error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching upline data'
        }
      });
    }
  }

  // Get user's downline (direct referrals)
  async getDownline(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { includeIndirect } = req.query; // Whether to include indirect downlines

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
        });
      }

      // Get direct referrals
      const directReferrals = await prisma.user.findMany({
        where: { referredById: userId },
        include: {
          profile: true,
          referralCode: true,
          _count: {
            select: {
              referrals: true, // Count their downlines
              commissions: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const formattedReferrals = directReferrals.map(ref => ({
        id: ref.id,
        email: ref.email,
        phone: ref.phone,
        role: ref.role,
        status: ref.status,
        profile: ref.profile,
        referralCode: ref.referralCode?.code,
        joinedAt: ref.createdAt,
        stats: {
          directReferrals: ref._count.referrals,
          totalCommissions: ref._count.commissions
        }
      }));

      let indirectReferrals: any[] = [];
      let totalDownlineCount = directReferrals.length;

      // If requested, fetch indirect downlines (team of teams)
      if (includeIndirect === 'true') {
        for (const ref of directReferrals) {
          const subDownlines = await this.getIndirectDownlines(ref.id);
          indirectReferrals.push(...subDownlines);
          totalDownlineCount += subDownlines.length;
        }
      }

      return res.json({
        success: true,
        data: {
          directReferrals: formattedReferrals,
          directCount: directReferrals.length,
          indirectReferrals: includeIndirect === 'true' ? indirectReferrals : undefined,
          totalDownlineCount
        }
      });
    } catch (error: any) {
      console.error('❌ Get downline error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching downline data'
        }
      });
    }
  }

  // Helper: Get all indirect downlines recursively
  private async getIndirectDownlines(userId: string, depth: number = 0, maxDepth: number = 10): Promise<any[]> {
    if (depth >= maxDepth) return []; // Prevent too deep recursion

    const referrals = await prisma.user.findMany({
      where: { referredById: userId },
      include: {
        profile: true,
        _count: {
          select: { referrals: true }
        }
      }
    });

    let allDownlines: any[] = [];

    for (const ref of referrals) {
      allDownlines.push({
        id: ref.id,
        email: ref.email,
        profile: ref.profile,
        depth: depth + 1,
        directReferrals: ref._count.referrals
      });

      // Recursively get their downlines
      const subDownlines = await this.getIndirectDownlines(ref.id, depth + 1, maxDepth);
      allDownlines.push(...subDownlines);
    }

    return allDownlines;
  }

  // Get network tree (visual hierarchy)
  async getNetworkTree(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { maxDepth = 5 } = req.query;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
        });
      }

      const buildTree = async (id: string, depth: number = 0): Promise<any> => {
        if (depth >= Number(maxDepth)) return null;

        const user = await prisma.user.findUnique({
          where: { id },
          include: {
            profile: true,
            referralCode: true,
            referrals: {
              include: {
                profile: true,
                _count: {
                  select: { referrals: true, commissions: true }
                }
              }
            }
          }
        });

        if (!user) return null;

        const children = await Promise.all(
          user.referrals.map(ref => buildTree(ref.id, depth + 1))
        );

        return {
          id: user.id,
          name: user.profile?.firstName && user.profile?.lastName
            ? `${user.profile.firstName} ${user.profile.lastName}`
            : user.email,
          email: user.email,
          status: user.status,
          joinedAt: user.createdAt,
          stats: {
            directReferrals: user.referrals.length,
            totalCommissions: user.referrals.reduce((sum, ref) => sum + ref._count.commissions, 0)
          },
          children: children.filter(c => c !== null)
        };
      };

      const tree = await buildTree(userId);

      return res.json({
        success: true,
        data: tree
      });
    } catch (error: any) {
      console.error('❌ Get network tree error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching network tree'
        }
      });
    }
  }

  // Get network statistics
  async getNetworkStats(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
        });
      }

      // Count direct referrals
      const directCount = await prisma.user.count({
        where: { referredById: userId }
      });

      // Get all downlines (recursive)
      const getAllDownlines = async (id: string): Promise<string[]> => {
        const referrals = await prisma.user.findMany({
          where: { referredById: id },
          select: { id: true }
        });

        let allIds = referrals.map(r => r.id);

        for (const ref of referrals) {
          const subIds = await getAllDownlines(ref.id);
          allIds.push(...subIds);
        }

        return allIds;
      };

      const allDownlineIds = await getAllDownlines(userId);
      const totalDownlineCount = allDownlineIds.length;

      // Active members in downline
      const activeDownlineCount = await prisma.user.count({
        where: {
          id: { in: allDownlineIds },
          status: 'ACTIVE'
        }
      });

      // Total commissions from network
      const networkCommissions = await prisma.commission.aggregate({
        where: {
          userId: { in: allDownlineIds }
        },
        _sum: {
          amount: true
        }
      });

      return res.json({
        success: true,
        data: {
          directReferrals: directCount,
          totalDownline: totalDownlineCount,
          activeMembers: activeDownlineCount,
          networkCommissions: networkCommissions._sum.amount || 0,
          networkLevels: Math.ceil(Math.log2(totalDownlineCount + 1)) // Approximate depth
        }
      });
    } catch (error: any) {
      console.error('❌ Get network stats error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching network statistics'
        }
      });
    }
  }
}

export const networkController = new NetworkController();
