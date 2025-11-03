import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to generate slug from text
const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-')      // Replace spaces with hyphens
    .replace(/-+/g, '-');      // Replace multiple hyphens with single hyphen
};

export class ProductController {
  // Get all products with optional filters
  async getProducts(req: Request, res: Response) {
    try {
      const { principalId, category, status } = req.query;

      const products = await prisma.product.findMany({
        where: {
          ...(principalId && { principalId: principalId as string }),
          ...(category && { category: category as string }),
          ...(status && { status: status as 'ACTIVE' | 'INACTIVE' })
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
            orderBy: {
              tierLevel: 'asc'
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

  // Get product by ID
  async getProductById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const product = await prisma.product.findUnique({
        where: { id },
        include: {
          principal: true,
          commissionRates: {
            orderBy: {
              tierLevel: 'asc'
            }
          }
        }
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PRODUCT_NOT_FOUND',
            message: 'Product not found'
          }
        });
      }

      return res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('❌ Get product error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching product'
        }
      });
    }
  }

  // Create product
  async createProduct(req: Request, res: Response) {
    try {
      const {
        principalId,
        name,
        code,
        category,
        description,
        baseCommissionRate,
        minCommissionRate,
        maxCommissionRate,
        status
      } = req.body;

      // Validate required fields
      if (!principalId || !name || !code || !category || baseCommissionRate === undefined) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_FIELDS',
            message: 'Principal ID, name, code, category, and base commission rate are required'
          }
        });
      }

      // Check if principal exists
      const principal = await prisma.principal.findUnique({
        where: { id: principalId }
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

      // Check if product code already exists
      const existingProduct = await prisma.product.findUnique({
        where: { code }
      });

      if (existingProduct) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'CODE_EXISTS',
            message: 'A product with this code already exists'
          }
        });
      }

      // Validate commission rates
      if (baseCommissionRate < 0 || baseCommissionRate > 100) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_COMMISSION_RATE',
            message: 'Commission rate must be between 0 and 100'
          }
        });
      }

      // Generate slug from name
      let slug = generateSlug(name);
      
      // Ensure slug is unique by checking and adding suffix if needed
      let slugExists = await prisma.product.findUnique({ where: { slug } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await prisma.product.findUnique({ where: { slug } });
        counter++;
      }

      const product = await prisma.product.create({
        data: {
          principalId,
          name,
          code,
          category,
          description: description || '',
          slug,
          baseCommissionRate,
          minCommissionRate: minCommissionRate || baseCommissionRate,
          maxCommissionRate: maxCommissionRate || baseCommissionRate,
          status: status || 'ACTIVE'
        },
        include: {
          principal: true
        }
      });

      return res.status(201).json({
        success: true,
        data: product,
        message: 'Product created successfully'
      });
    } catch (error) {
      console.error('❌ Create product error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while creating product'
        }
      });
    }
  }

  // Update product
  async updateProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const {
        principalId,
        name,
        code,
        category,
        description,
        baseCommissionRate,
        minCommissionRate,
        maxCommissionRate,
        status
      } = req.body;

      // Check if product exists
      const existingProduct = await prisma.product.findUnique({
        where: { id }
      });

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PRODUCT_NOT_FOUND',
            message: 'Product not found'
          }
        });
      }

      // If updating principal, check if it exists
      if (principalId) {
        const principal = await prisma.principal.findUnique({
          where: { id: principalId }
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
      }

      // If updating code, check if new code already exists
      if (code && code !== existingProduct.code) {
        const codeExists = await prisma.product.findUnique({
          where: { code }
        });

        if (codeExists) {
          return res.status(409).json({
            success: false,
            error: {
              code: 'CODE_EXISTS',
              message: 'A product with this code already exists'
            }
          });
        }
      }

      // Validate commission rates if provided
      if (baseCommissionRate !== undefined && (baseCommissionRate < 0 || baseCommissionRate > 100)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_COMMISSION_RATE',
            message: 'Commission rate must be between 0 and 100'
          }
        });
      }

      const product = await prisma.product.update({
        where: { id },
        data: {
          ...(principalId && { principalId }),
          ...(name && { name }),
          ...(code && { code }),
          ...(category && { category }),
          ...(description !== undefined && { description }),
          ...(baseCommissionRate !== undefined && { baseCommissionRate }),
          ...(minCommissionRate !== undefined && { minCommissionRate }),
          ...(maxCommissionRate !== undefined && { maxCommissionRate }),
          ...(status && { status })
        },
        include: {
          principal: true
        }
      });

      return res.json({
        success: true,
        data: product,
        message: 'Product updated successfully'
      });
    } catch (error) {
      console.error('❌ Update product error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while updating product'
        }
      });
    }
  }

  // Delete product
  async deleteProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if product exists
      const existingProduct = await prisma.product.findUnique({
        where: { id }
      });

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PRODUCT_NOT_FOUND',
            message: 'Product not found'
          }
        });
      }

      // You might want to add checks for related records (commissions, transactions, etc.)
      // For now, we'll just delete it

      await prisma.product.delete({
        where: { id }
      });

      return res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      console.error('❌ Delete product error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while deleting product'
        }
      });
    }
  }

  // Update product custom fields configuration
  async updateCustomFields(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { customFields } = req.body;

      // Validate custom fields structure
      if (!Array.isArray(customFields)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_DATA',
            message: 'Custom fields must be an array'
          }
        });
      }

      // Validate each field configuration
      for (const field of customFields) {
        if (!field.name || !field.label || !field.type) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_FIELD',
              message: 'Each field must have name, label, and type'
            }
          });
        }
      }

      const product = await prisma.product.update({
        where: { id },
        data: { customFields },
        include: {
          principal: {
            select: {
              name: true,
              code: true
            }
          }
        }
      });

      return res.json({
        success: true,
        data: product,
        message: 'Product custom fields updated successfully'
      });
    } catch (error) {
      console.error('❌ Update custom fields error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while updating custom fields'
        }
      });
    }
  }
}

export const productController = new ProductController();
