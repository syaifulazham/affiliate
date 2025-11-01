import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CommissionRateController {
  // Get all commission rates for a product
  async getCommissionRates(req: Request, res: Response) {
    try {
      const { productId } = req.params;

      const rates = await prisma.commissionRate.findMany({
        where: { productId },
        orderBy: { tierLevel: 'asc' }
      });

      return res.json({
        success: true,
        data: rates
      });
    } catch (error: any) {
      console.error('❌ Get commission rates error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching commission rates'
        }
      });
    }
  }

  // Create or update commission rates for a product (bulk upsert)
  async upsertCommissionRates(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const { tiers } = req.body; // Array of { tierLevel, ratePercentage, fixedAmount? }

      // Validate required fields
      if (!tiers || !Array.isArray(tiers)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Tiers array is required'
          }
        });
      }

      // Validate product exists
      const product = await prisma.product.findUnique({
        where: { id: productId }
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

      // Validate tier levels
      for (const tier of tiers) {
        if (tier.tierLevel === undefined || tier.tierLevel === null || tier.tierLevel < 0) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_TIER_LEVEL',
              message: 'Tier level must be a non-negative number'
            }
          });
        }

        if (tier.ratePercentage === undefined || tier.ratePercentage < 0 || tier.ratePercentage > 100) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_RATE',
              message: 'Rate percentage must be between 0 and 100'
            }
          });
        }
      }

      // Delete existing rates for this product
      await prisma.commissionRate.deleteMany({
        where: { productId }
      });

      // Create new rates
      const createdRates = await prisma.commissionRate.createMany({
        data: tiers.map((tier: any) => ({
          productId,
          tierLevel: tier.tierLevel,
          ratePercentage: tier.ratePercentage,
          fixedAmount: tier.fixedAmount || null,
          isActive: true
        }))
      });

      // Fetch the created rates
      const rates = await prisma.commissionRate.findMany({
        where: { productId },
        orderBy: { tierLevel: 'asc' }
      });

      return res.json({
        success: true,
        data: rates,
        message: `Successfully configured ${createdRates.count} commission tier(s)`
      });
    } catch (error: any) {
      console.error('❌ Upsert commission rates error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: error.message || 'An error occurred while updating commission rates'
        }
      });
    }
  }

  // Delete a specific commission rate
  async deleteCommissionRate(req: Request, res: Response) {
    try {
      const { id } = req.params;

      await prisma.commissionRate.delete({
        where: { id }
      });

      return res.json({
        success: true,
        message: 'Commission rate deleted successfully'
      });
    } catch (error: any) {
      console.error('❌ Delete commission rate error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while deleting commission rate'
        }
      });
    }
  }

  // Delete all commission rates for a product
  async deleteAllCommissionRates(req: Request, res: Response) {
    try {
      const { productId } = req.params;

      const result = await prisma.commissionRate.deleteMany({
        where: { productId }
      });

      return res.json({
        success: true,
        message: `Deleted ${result.count} commission rate(s)`,
        count: result.count
      });
    } catch (error: any) {
      console.error('❌ Delete all commission rates error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while deleting commission rates'
        }
      });
    }
  }
}

export const commissionRateController = new CommissionRateController();
