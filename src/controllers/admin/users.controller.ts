import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export class AdminUsersController {
  // Get all administrative users (exclude affiliate members)
  async getAllAdminUsers(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, role, status, search } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      // Build where clause - only admin roles
      const where: any = {
        role: {
          in: ['SUPER_ADMIN', 'AGENCY_ADMIN', 'STAFF', 'VIEWER']
        }
      };

      if (role && role !== 'all') {
        where.role = role;
      }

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

      // Get users with pagination
      const users = await prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
          profile: {
            select: {
              firstName: true,
              lastName: true,
              displayName: true
            }
          }
        }
      });

      return res.json({
        success: true,
        data: {
          users,
          pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum)
          }
        }
      });
    } catch (error: any) {
      console.error('❌ Get all admin users error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching users'
        }
      });
    }
  }

  // Get user by ID
  async getUserById(req: Request, res: Response) {
    try {
      const { userId } = req.params;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
          profile: true,
          bankingInfo: true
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
        data: user
      });
    } catch (error: any) {
      console.error('❌ Get user by ID error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching user details'
        }
      });
    }
  }

  // Create new administrative user
  async createAdminUser(req: Request, res: Response) {
    try {
      let {
        email,
        phone,
        password,
        role,
        firstName,
        lastName,
        identificationNo,
        address1,
        city,
        state,
        postcode
      } = req.body;

      // Validate required fields
      if (!email || !phone || !password || !role || !firstName || !lastName || !identificationNo) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields'
          }
        });
      }

      // Validate role
      if (!['SUPER_ADMIN', 'AGENCY_ADMIN', 'STAFF', 'VIEWER'].includes(role)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ROLE',
            message: 'Invalid role. Must be SUPER_ADMIN, AGENCY_ADMIN, STAFF, or VIEWER'
          }
        });
      }

      // Format phone number to international format if needed
      if (phone.startsWith('0')) {
        phone = '+6' + phone.substring(1);
      } else if (!phone.startsWith('+')) {
        phone = '+60' + phone;
      }

      // Check if email already exists
      const existingEmail = await prisma.user.findUnique({
        where: { email }
      });

      if (existingEmail) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'EMAIL_EXISTS',
            message: 'Email already registered'
          }
        });
      }

      // Check if phone already exists
      const existingPhone = await prisma.user.findUnique({
        where: { phone }
      });

      if (existingPhone) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'PHONE_EXISTS',
            message: 'Phone number already registered'
          }
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user with profile
      const user = await prisma.user.create({
        data: {
          email,
          phone,
          password: hashedPassword,
          role,
          status: 'ACTIVE',
          emailVerified: true,
          profile: {
            create: {
              firstName,
              lastName,
              identificationNo,
              address1: address1 || 'N/A',
              city: city || 'Kuala Lumpur',
              state: state || 'WP_KUALA_LUMPUR',
              postcode: postcode || '50000'
            }
          }
        },
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          createdAt: true,
          profile: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      });

      return res.status(201).json({
        success: true,
        data: user,
        message: 'User created successfully'
      });
    } catch (error: any) {
      console.error('❌ Create admin user error:', error);
      console.error('Error details:', {
        code: error.code,
        meta: error.meta,
        message: error.message
      });
      
      // Handle unique constraint violations
      if (error.code === 'P2002') {
        const field = error.meta?.target?.[0];
        return res.status(400).json({
          success: false,
          error: {
            code: 'DUPLICATE_ENTRY',
            message: `${field} already exists`
          }
        });
      }

      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: error.message || 'An error occurred while creating user',
          details: process.env.NODE_ENV === 'development' ? error.message : undefined
        }
      });
    }
  }

  // Update user status
  async updateUserStatus(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const { status } = req.body;

      if (!['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_STATUS',
            message: 'Invalid status'
          }
        });
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: { status },
        select: {
          id: true,
          email: true,
          status: true
        }
      });

      return res.json({
        success: true,
        data: user,
        message: 'User status updated successfully'
      });
    } catch (error: any) {
      console.error('❌ Update user status error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while updating user status'
        }
      });
    }
  }

  // Delete user
  async deleteUser(req: Request, res: Response) {
    try {
      const { userId } = req.params;

      // Prevent deleting own account
      const requestingUser = (req as any).user;
      if (requestingUser?.userId === userId) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'CANNOT_DELETE_SELF',
            message: 'Cannot delete your own account'
          }
        });
      }

      await prisma.user.delete({
        where: { id: userId }
      });

      return res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error: any) {
      console.error('❌ Delete user error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while deleting user'
        }
      });
    }
  }
}

export const adminUsersController = new AdminUsersController();
