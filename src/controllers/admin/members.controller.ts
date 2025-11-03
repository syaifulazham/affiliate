import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class MembersController {
  // Get all members with pagination
  async getAllMembers(req: Request, res: Response) {
    try {
      const { 
        page = 1, 
        limit = 10, 
        status, 
        search 
      } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      // Build where clause
      const where: any = {
        role: 'AFFILIATE_MEMBER' // Only show affiliate members
      };

      if (status && status !== 'all') {
        where.status = status;
      }

      if (search) {
        where.OR = [
          { email: { contains: search as string } },
          { phone: { contains: search as string } },
          {
            profile: {
              OR: [
                { firstName: { contains: search as string } },
                { lastName: { contains: search as string } }
              ]
            }
          }
        ];
      }

      // Get total count
      const total = await prisma.user.count({ where });

      // Get members with pagination
      const members = await prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          profile: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          referralCode: {
            select: {
              code: true
            }
          },
          _count: {
            select: {
              referrals: true
            }
          }
        }
      });

      return res.json({
        success: true,
        data: {
          members,
          pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum)
          }
        }
      });
    } catch (error: any) {
      console.error('❌ Get all members error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching members'
        }
      });
    }
  }

  // Get member by ID
  async getMemberById(req: Request, res: Response) {
    try {
      const { memberId } = req.params;

      const member = await prisma.user.findUnique({
        where: { id: memberId },
        include: {
          profile: true,
          referralCode: true,
          referredBy: {
            include: {
              profile: true
            }
          },
          _count: {
            select: {
              referrals: true,
              commissions: true,
              transactions: true
            }
          }
        }
      });

      if (!member) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'MEMBER_NOT_FOUND',
            message: 'Member not found'
          }
        });
      }

      return res.json({
        success: true,
        data: member
      });
    } catch (error: any) {
      console.error('❌ Get member by ID error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching member details'
        }
      });
    }
  }

  // Get member's network (upline + downline)
  async getMemberNetwork(req: Request, res: Response) {
    try {
      const { memberId } = req.params;
      const { uplineDepth = 2, downlineDepth = 2 } = req.query;

      const uplineLevels = parseInt(uplineDepth as string);
      const downlineLevels = parseInt(downlineDepth as string);

      // Get member details
      const member = await prisma.user.findUnique({
        where: { id: memberId },
        include: {
          profile: true,
          referralCode: true,
          _count: {
            select: {
              referrals: true,
              commissions: true
            }
          }
        }
      });

      if (!member) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'MEMBER_NOT_FOUND',
            message: 'Member not found'
          }
        });
      }

      // Build upline chain
      const getUplineChain = async (userId: string, depth: number): Promise<any[]> => {
        if (depth === 0) return [];

        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            referredBy: {
              include: {
                profile: true,
                referralCode: true,
                _count: {
                  select: { referrals: true }
                }
              }
            }
          }
        });

        if (!user?.referredBy) return [];

        const upline = {
          id: user.referredBy.id,
          email: user.referredBy.email,
          phone: user.referredBy.phone,
          status: user.referredBy.status,
          profile: user.referredBy.profile,
          referralCode: user.referredBy.referralCode?.code,
          downlineCount: user.referredBy._count.referrals,
          level: depth
        };

        const furtherUpline = await getUplineChain(user.referredBy.id, depth - 1);
        return [upline, ...furtherUpline];
      };

      // Build downline tree
      const getDownlineTree = async (userId: string, depth: number): Promise<any[]> => {
        if (depth === 0) return [];

        const referrals = await prisma.user.findMany({
          where: { referredById: userId },
          include: {
            profile: true,
            referralCode: true,
            _count: {
              select: { referrals: true }
            }
          }
        });

        const downlineWithChildren = await Promise.all(
          referrals.map(async (ref) => ({
            id: ref.id,
            email: ref.email,
            phone: ref.phone,
            status: ref.status,
            profile: ref.profile,
            referralCode: ref.referralCode?.code,
            downlineCount: ref._count.referrals,
            level: depth,
            children: await getDownlineTree(ref.id, depth - 1)
          }))
        );

        return downlineWithChildren;
      };

      const upline = await getUplineChain(memberId, uplineLevels);
      const downline = await getDownlineTree(memberId, downlineLevels);

      return res.json({
        success: true,
        data: {
          member: {
            id: member.id,
            email: member.email,
            phone: member.phone,
            status: member.status,
            profile: member.profile,
            referralCode: member.referralCode?.code,
            stats: {
              directReferrals: member._count.referrals,
              totalCommissions: member._count.commissions
            }
          },
          upline,
          downline,
          metadata: {
            uplineDepth: uplineLevels,
            downlineDepth: downlineLevels
          }
        }
      });
    } catch (error: any) {
      console.error('❌ Get member network error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching member network'
        }
      });
    }
  }
}

export const membersController = new MembersController();
