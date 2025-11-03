import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PublicController {
  // Get public product details (no auth required)
  async getProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const product = await prisma.product.findUnique({
        where: { id },
        include: {
          principal: {
            select: {
              id: true,
              name: true,
              code: true,
              description: true,
              website: true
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
        }
      });

      // Check if product exists and is active
      if (!product || product.status !== 'ACTIVE') {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Product not found'
          }
        });
      }

      return res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('❌ Get public product error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while fetching product'
        }
      });
    }
  }

  // Submit quote request from public (no auth required)
  async submitQuoteRequest(req: Request, res: Response) {
    try {
      const { productId, fullName, email, phone, icNumber, customFields, referralCode } = req.body;

      // Validate required fields
      if (!productId || !fullName || !email || !phone) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_FIELDS',
            message: 'Product ID, full name, email, and phone are required'
          }
        });
      }

      // Verify product exists
      const product = await prisma.product.findUnique({
        where: { id: productId, status: 'ACTIVE' },
        include: { principal: true }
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

      // Validate referral code if provided
      let referrerId = null;
      if (referralCode) {
        const referrer = await prisma.referralCode.findUnique({
          where: { code: referralCode },
          include: { user: true }
        });

        if (referrer) {
          referrerId = referrer.userId;
        }
      }

      // Create quote request (you can create a QuoteRequest model or use Transaction)
      // For now, we'll create a transaction record with PENDING status
      const quoteRequest = await prisma.transaction.create({
        data: {
          productId,
          customerId: referrerId || 'PUBLIC', // Temporary - will link to customer later
          affiliateId: referrerId,
          type: 'POLICY_SALE',
          status: 'PENDING',
          amount: product.basePrice || 0,
          currency: product.currency,
          description: `Quote request for ${product.name}`,
          metadata: {
            fullName,
            email,
            phone,
            icNumber,
            customFields,
            referralCode,
            source: 'affiliate_link',
            requestedAt: new Date().toISOString()
          }
        }
      });

      // TODO: Send email notification to admin and affiliate

      return res.status(201).json({
        success: true,
        data: {
          quoteRequestId: quoteRequest.id,
          message: 'Quote request submitted successfully. We will contact you shortly.'
        }
      });
    } catch (error) {
      console.error('❌ Submit quote request error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while submitting quote request'
        }
      });
    }
  }
}

export const publicController = new PublicController();
