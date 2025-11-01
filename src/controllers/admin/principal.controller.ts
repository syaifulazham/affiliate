import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PrincipalController {
  // Get all principals
  async getPrincipals(req: Request, res: Response) {
    try {
      const principals = await prisma.principal.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { products: true }
          }
        }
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

  // Get principal by ID
  async getPrincipalById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const principal = await prisma.principal.findUnique({
        where: { id },
        include: {
          products: true,
          _count: {
            select: { products: true }
          }
        }
      });

      if (!principal) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PRINCIPAL_NOT_FOUND',
            message: 'Principal not found'
          }
        });
      }

      return res.json({
        success: true,
        data: principal
      });
    } catch (error) {
      console.error('❌ Get principal error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching principal'
        }
      });
    }
  }

  // Create principal
  async createPrincipal(req: Request, res: Response) {
    try {
      const { name, code, email, phone, address, contactPerson, description, website, city, state, postcode } = req.body;

      // Validate required fields
      if (!name || !code || !email || !phone) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_FIELDS',
            message: 'Name, code, email, and phone are required'
          }
        });
      }

      // Check if code already exists
      const existingCode = await prisma.principal.findUnique({
        where: { code }
      });

      if (existingCode) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'CODE_EXISTS',
            message: 'A principal with this code already exists'
          }
        });
      }

      // Check if name already exists
      const existingName = await prisma.principal.findUnique({
        where: { name }
      });

      if (existingName) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'NAME_EXISTS',
            message: 'A principal with this name already exists'
          }
        });
      }

      const principal = await prisma.principal.create({
        data: {
          name,
          code,
          email,
          phone,
          contactPerson,
          description,
          website,
          address,
          city,
          state,
          postcode,
          isActive: true
        }
      });

      return res.status(201).json({
        success: true,
        data: principal,
        message: 'Principal created successfully'
      });
    } catch (error: any) {
      console.error('❌ Create principal error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: error.message || 'An error occurred while creating principal'
        }
      });
    }
  }

  // Update principal
  async updatePrincipal(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, code, email, phone, address, contactPerson, description, website, city, state, postcode, isActive } = req.body;

      // Check if principal exists
      const existingPrincipal = await prisma.principal.findUnique({
        where: { id }
      });

      if (!existingPrincipal) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PRINCIPAL_NOT_FOUND',
            message: 'Principal not found'
          }
        });
      }

      // If updating code, check if new code already exists
      if (code && code !== existingPrincipal.code) {
        const codeExists = await prisma.principal.findUnique({
          where: { code }
        });

        if (codeExists) {
          return res.status(409).json({
            success: false,
            error: {
              code: 'CODE_EXISTS',
              message: 'A principal with this code already exists'
            }
          });
        }
      }

      const principal = await prisma.principal.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(code && { code }),
          ...(email !== undefined && { email }),
          ...(phone !== undefined && { phone }),
          ...(address !== undefined && { address }),
          ...(city !== undefined && { city }),
          ...(state !== undefined && { state }),
          ...(postcode !== undefined && { postcode }),
          ...(contactPerson !== undefined && { contactPerson }),
          ...(description !== undefined && { description }),
          ...(website !== undefined && { website }),
          ...(isActive !== undefined && { isActive })
        }
      });

      return res.json({
        success: true,
        data: principal,
        message: 'Principal updated successfully'
      });
    } catch (error) {
      console.error('❌ Update principal error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while updating principal'
        }
      });
    }
  }

  // Delete principal
  async deletePrincipal(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if principal exists
      const existingPrincipal = await prisma.principal.findUnique({
        where: { id },
        include: {
          _count: {
            select: { products: true }
          }
        }
      });

      if (!existingPrincipal) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PRINCIPAL_NOT_FOUND',
            message: 'Principal not found'
          }
        });
      }

      // Check if principal has products
      if (existingPrincipal._count.products > 0) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'PRINCIPAL_HAS_PRODUCTS',
            message: 'Cannot delete principal with associated products'
          }
        });
      }

      await prisma.principal.delete({
        where: { id }
      });

      return res.json({
        success: true,
        message: 'Principal deleted successfully'
      });
    } catch (error) {
      console.error('❌ Delete principal error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while deleting principal'
        }
      });
    }
  }
}

export const principalController = new PrincipalController();
