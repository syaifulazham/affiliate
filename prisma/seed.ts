import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a test principal (insurance company)
  const allianz = await prisma.principal.upsert({
    where: { code: 'ALLIANZ' },
    update: {},
    create: {
      name: 'Allianz Malaysia',
      code: 'ALLIANZ',
      description: 'Leading insurance provider in Malaysia',
      companyRegNo: '123456-A',
      licenseNo: 'BNM-001',
      email: 'contact@allianz.com.my',
      phone: '+60321234567',
      address: 'Menara Allianz Sentral',
      city: 'Kuala Lumpur',
      state: 'WP_KUALA_LUMPUR',
      postcode: '50470',
      isActive: true
    }
  });

  console.log('✅ Created principal:', allianz.name);

  // Create test products
  const lifeProduct = await prisma.product.upsert({
    where: { code: 'ALLIANZ-LIFE-001' },
    update: {},
    create: {
      principalId: allianz.id,
      name: 'Life Protection Plus',
      code: 'ALLIANZ-LIFE-001',
      category: 'LIFE_INSURANCE',
      description: 'Comprehensive life insurance coverage with investment benefits',
      features: [
        'Coverage up to RM500,000',
        'Investment-linked returns',
        'Critical illness rider',
        'Waiver of premium benefit'
      ],
      basePrice: new Decimal('200.00'),
      minPrice: new Decimal('150.00'),
      maxPrice: new Decimal('500.00'),
      currency: 'MYR',
      coverageAmount: new Decimal('500000.00'),
      minAge: 18,
      maxAge: 65,
      status: 'ACTIVE',
      slug: 'life-protection-plus',
      isFeatured: true,
      displayOrder: 1,
      commissionEnabled: true,
      maxTierLevel: 3  // 3-tier commission for this product
    }
  });

  console.log('✅ Created product:', lifeProduct.name);

  const medicalProduct = await prisma.product.upsert({
    where: { code: 'ALLIANZ-MEDICAL-001' },
    update: {},
    create: {
      principalId: allianz.id,
      name: 'Medical Shield Premium',
      code: 'ALLIANZ-MEDICAL-001',
      category: 'MEDICAL_INSURANCE',
      description: 'Premium medical and hospitalization coverage',
      features: [
        'Annual limit up to RM100,000',
        'Cashless hospital admission',
        'Outpatient coverage',
        'Maternity benefits'
      ],
      basePrice: new Decimal('150.00'),
      minPrice: new Decimal('100.00'),
      maxPrice: new Decimal('300.00'),
      currency: 'MYR',
      coverageAmount: new Decimal('100000.00'),
      minAge: 18,
      maxAge: 70,
      status: 'ACTIVE',
      slug: 'medical-shield-premium',
      isFeatured: true,
      displayOrder: 2,
      commissionEnabled: true,
      maxTierLevel: 4  // 4-tier commission for this product (different from Life)
    }
  });

  console.log('✅ Created product:', medicalProduct.name);

  // Create commission rates for Life product (3 tiers)
  await prisma.commissionRate.createMany({
    data: [
      {
        productId: lifeProduct.id,
        tierLevel: 1,
        ratePercentage: new Decimal('5.00'),  // 5% for direct referral
        isActive: true
      },
      {
        productId: lifeProduct.id,
        tierLevel: 2,
        ratePercentage: new Decimal('2.00'),  // 2% for level 2
        isActive: true
      },
      {
        productId: lifeProduct.id,
        tierLevel: 3,
        ratePercentage: new Decimal('1.00'),  // 1% for level 3
        isActive: true
      }
    ]
  });

  console.log('✅ Created 3-tier commission rates for Life product');

  // Create commission rates for Medical product (4 tiers - different structure!)
  await prisma.commissionRate.createMany({
    data: [
      {
        productId: medicalProduct.id,
        tierLevel: 1,
        ratePercentage: new Decimal('6.00'),  // 6% for direct referral
        isActive: true
      },
      {
        productId: medicalProduct.id,
        tierLevel: 2,
        ratePercentage: new Decimal('3.00'),  // 3% for level 2
        isActive: true
      },
      {
        productId: medicalProduct.id,
        tierLevel: 3,
        ratePercentage: new Decimal('2.00'),  // 2% for level 3
        isActive: true
      },
      {
        productId: medicalProduct.id,
        tierLevel: 4,
        ratePercentage: new Decimal('1.00'),  // 1% for level 4
        isActive: true
      }
    ]
  });

  console.log('✅ Created 4-tier commission rates for Medical product');

  // Create email templates
  await prisma.emailTemplate.upsert({
    where: { name: 'WELCOME_EMAIL' },
    update: {},
    create: {
      name: 'WELCOME_EMAIL',
      subject: 'Welcome to Insurance Affiliate Platform',
      body: `
        <h1>Welcome {{userName}}!</h1>
        <p>Thank you for joining our insurance affiliate platform.</p>
        <p>Your referral code is: <strong>{{referralCode}}</strong></p>
        <p>Start sharing and earning commissions today!</p>
      `,
      variables: ['userName', 'referralCode'],
      isActive: true
    }
  });

  await prisma.emailTemplate.upsert({
    where: { name: 'COMMISSION_EARNED' },
    update: {},
    create: {
      name: 'COMMISSION_EARNED',
      subject: 'New Commission Earned - RM{{amount}}',
      body: `
        <h1>Congratulations {{userName}}!</h1>
        <p>You've earned a new commission of <strong>RM{{amount}}</strong></p>
        <p>Transaction: {{transactionNo}}</p>
        <p>Tier Level: {{tierLevel}}</p>
        <p>Check your dashboard for details.</p>
      `,
      variables: ['userName', 'amount', 'transactionNo', 'tierLevel'],
      isActive: true
    }
  });

  console.log('✅ Created email templates');

  // Create system settings
  await prisma.systemSetting.upsert({
    where: { key: 'PLATFORM_NAME' },
    update: {},
    create: {
      key: 'PLATFORM_NAME',
      value: 'Insurance Affiliate Platform',
      description: 'Name of the platform',
      dataType: 'string',
      isPublic: true
    }
  });

  await prisma.systemSetting.upsert({
    where: { key: 'MIN_PAYOUT_AMOUNT' },
    update: {},
    create: {
      key: 'MIN_PAYOUT_AMOUNT',
      value: '100.00',
      description: 'Minimum amount in MYR for payout request',
      dataType: 'number',
      isPublic: false
    }
  });

  await prisma.systemSetting.upsert({
    where: { key: 'MAX_REFERRAL_DEPTH' },
    update: {},
    create: {
      key: 'MAX_REFERRAL_DEPTH',
      value: '10',
      description: 'Maximum referral depth/tier levels',
      dataType: 'number',
      isPublic: false
    }
  });

  console.log('✅ Created system settings');

  console.log('\n🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
