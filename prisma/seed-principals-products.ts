import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🏢 Seeding Principals and Products...\n');

  // ============================================
  // PRINCIPALS (Malaysian Insurance Companies)
  // ============================================
  
  console.log('📋 Creating Principals...');

  const greatEastern = await prisma.principal.create({
    data: {
      name: 'Great Eastern Life Assurance (Malaysia) Berhad',
      code: 'GREAT_EASTERN',
      description: 'Great Eastern is the oldest and most established life insurance group in Malaysia and Singapore. We provide comprehensive insurance solutions including life, medical, and investment-linked products.',
      companyRegNo: '93745-K',
      licenseNo: 'LIC/2024/001',
      contactPerson: 'Tan Wei Ming',
      email: 'contact@greateastern.com.my',
      phone: '+603-4259-8888',
      website: 'https://www.greateasternlife.com.my',
      address: 'Menara Great Eastern, 303 Jalan Ampang',
      city: 'Kuala Lumpur',
      state: 'WP_KUALA_LUMPUR',
      postcode: '50450',
      isActive: true
    }
  });

  const prudential = await prisma.principal.create({
    data: {
      name: 'Prudential Assurance Malaysia Berhad',
      code: 'PRUDENTIAL',
      description: 'Prudential is a leading life insurance company in Malaysia, offering protection and investment products that help customers grow and protect their wealth.',
      companyRegNo: '91413-K',
      licenseNo: 'LIC/2024/002',
      contactPerson: 'Lim Siew Hui',
      email: 'customer@prudential.com.my',
      phone: '+603-2771-0228',
      website: 'https://www.prudential.com.my',
      address: 'Level 12, Prudential Tower, 10 Jalan Sultan Ismail',
      city: 'Kuala Lumpur',
      state: 'WP_KUALA_LUMPUR',
      postcode: '50250',
      isActive: true
    }
  });

  const allianz = await prisma.principal.create({
    data: {
      name: 'Allianz Malaysia Berhad',
      code: 'ALLIANZ',
      description: 'Allianz is one of the world\'s leading insurers and asset managers, providing comprehensive insurance and investment solutions in Malaysia.',
      companyRegNo: '4139-N',
      licenseNo: 'LIC/2024/003',
      contactPerson: 'Ahmad Rizal',
      email: 'info@allianz.com.my',
      phone: '+603-2264-1188',
      website: 'https://www.allianz.com.my',
      address: 'Level 29, Menara Allianz Sentral, 203 Jalan Tun Sambanthan',
      city: 'Kuala Lumpur',
      state: 'WP_KUALA_LUMPUR',
      postcode: '50470',
      isActive: true
    }
  });

  const manulife = await prisma.principal.create({
    data: {
      name: 'Manulife Insurance Berhad',
      code: 'MANULIFE',
      description: 'Manulife is a leading international financial services provider, helping customers achieve their dreams and aspirations through comprehensive insurance solutions.',
      companyRegNo: '94306-M',
      licenseNo: 'LIC/2024/004',
      contactPerson: 'Sarah Tan',
      email: 'service@manulife.com.my',
      phone: '+603-2719-9228',
      website: 'https://www.manulife.com.my',
      address: 'Manulife Tower, 6 Jalan Gelenggang',
      city: 'Kuala Lumpur',
      state: 'WP_KUALA_LUMPUR',
      postcode: '50490',
      isActive: true
    }
  });

  const tokioMarine = await prisma.principal.create({
    data: {
      name: 'Tokio Marine Insurance Malaysia Berhad',
      code: 'TOKIO_MARINE',
      description: 'Tokio Marine is a leading general insurance company in Malaysia, offering comprehensive protection for individuals and businesses.',
      companyRegNo: '8497-M',
      licenseNo: 'LIC/2024/005',
      contactPerson: 'Kevin Wong',
      email: 'contact@tokiomarine.com.my',
      phone: '+603-2053-6888',
      website: 'https://www.tokiomarine.com.my',
      address: 'Level 7 & 8, Wisma Tokio Marine Life, 189 Jalan Tun Razak',
      city: 'Kuala Lumpur',
      state: 'WP_KUALA_LUMPUR',
      postcode: '50400',
      isActive: true
    }
  });

  console.log('✅ 5 Principals created\n');

  // ============================================
  // PRODUCTS
  // ============================================

  console.log('📦 Creating Products...\n');

  // GREAT EASTERN PRODUCTS
  console.log('🏢 Great Eastern Products...');

  await prisma.product.create({
    data: {
      principalId: greatEastern.id,
      name: 'GreatLink Platinum',
      code: 'GE-LINK-001',
      category: 'INVESTMENT_LINKED',
      description: 'A flexible investment-linked insurance plan that provides life protection while allowing you to grow your wealth through various investment funds.',
      features: JSON.stringify([
        'Life protection coverage',
        'Flexible premium payment',
        'Choice of 12 investment funds',
        'Free fund switching',
        'Partial withdrawal allowed',
        'Bonus units allocation'
      ]),
      basePrice: 3000.00,
      minPrice: 1000.00,
      maxPrice: 100000.00,
      coverageAmount: 500000.00,
      minAge: 18,
      maxAge: 65,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'greatlink-platinum',
      baseCommissionRate: 35.00,
      maxTierLevel: 5,
      commissionEnabled: true,
      isFeatured: true,
      displayOrder: 1
    }
  });

  await prisma.product.create({
    data: {
      principalId: greatEastern.id,
      name: 'GreatCare Medical Plus',
      code: 'GE-MED-001',
      category: 'MEDICAL_INSURANCE',
      description: 'Comprehensive medical coverage for hospitalization, surgical expenses, and outpatient treatments at panel hospitals across Malaysia.',
      features: JSON.stringify([
        'Annual limit up to RM500,000',
        'Cashless admission at panel hospitals',
        'Coverage for pre and post hospitalization',
        'Outpatient kidney dialysis',
        'Cancer treatment coverage',
        'No claim bonus up to 20%'
      ]),
      basePrice: 2500.00,
      minPrice: 1200.00,
      maxPrice: 8000.00,
      coverageAmount: 500000.00,
      minAge: 30,
      maxAge: 70,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'greatcare-medical-plus',
      baseCommissionRate: 25.00,
      maxTierLevel: 4,
      commissionEnabled: true,
      isFeatured: true,
      displayOrder: 2
    }
  });

  await prisma.product.create({
    data: {
      principalId: greatEastern.id,
      name: 'Great LifeSecure Term',
      code: 'GE-LIFE-001',
      category: 'LIFE_INSURANCE',
      description: 'Affordable term life insurance providing substantial coverage to protect your family\'s financial future.',
      features: JSON.stringify([
        'High coverage at low premium',
        'Death and total permanent disability coverage',
        'Terminal illness benefit',
        'Flexible coverage period (10-30 years)',
        'Premium guaranteed for term selected',
        'Optional riders available'
      ]),
      basePrice: 800.00,
      minPrice: 400.00,
      maxPrice: 5000.00,
      coverageAmount: 1000000.00,
      minAge: 18,
      maxAge: 60,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'great-lifesecure-term',
      baseCommissionRate: 40.00,
      maxTierLevel: 5,
      commissionEnabled: true,
      displayOrder: 3
    }
  });

  // PRUDENTIAL PRODUCTS
  console.log('🏢 Prudential Products...');

  await prisma.product.create({
    data: {
      principalId: prudential.id,
      name: 'PRULink Assurance Account',
      code: 'PRU-LINK-001',
      category: 'INVESTMENT_LINKED',
      description: 'Investment-linked plan offering protection and investment growth potential with multiple fund options.',
      features: JSON.stringify([
        'Life and investment protection',
        '15+ fund choices',
        'Regular premium top-ups',
        'Fund switching flexibility',
        'Loyalty bonus',
        'Online account management'
      ]),
      basePrice: 2500.00,
      minPrice: 1000.00,
      maxPrice: 80000.00,
      coverageAmount: 400000.00,
      minAge: 18,
      maxAge: 65,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'prulink-assurance-account',
      baseCommissionRate: 38.00,
      maxTierLevel: 5,
      commissionEnabled: true,
      isFeatured: true,
      displayOrder: 4
    }
  });

  await prisma.product.create({
    data: {
      principalId: prudential.id,
      name: 'PRUMed Protect',
      code: 'PRU-MED-001',
      category: 'MEDICAL_INSURANCE',
      description: 'Medical and health insurance providing coverage for hospitalization and surgical procedures in Malaysia.',
      features: JSON.stringify([
        'Annual limit RM400,000',
        'Panel and non-panel hospital coverage',
        'Post-hospitalization care',
        'Day surgery coverage',
        'Emergency overseas coverage',
        'Hassle-free claims'
      ]),
      basePrice: 2200.00,
      minPrice: 1000.00,
      maxPrice: 7000.00,
      coverageAmount: 400000.00,
      minAge: 30,
      maxAge: 70,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'prumed-protect',
      baseCommissionRate: 28.00,
      maxTierLevel: 4,
      commissionEnabled: true,
      displayOrder: 5
    }
  });

  await prisma.product.create({
    data: {
      principalId: prudential.id,
      name: 'PRUTerm 65',
      code: 'PRU-LIFE-001',
      category: 'LIFE_INSURANCE',
      description: 'Affordable term life insurance protection for your family up to age 65.',
      features: JSON.stringify([
        'Coverage up to RM2 million',
        'Death benefit',
        'Total permanent disability benefit',
        'Terminal illness benefit',
        'Guaranteed renewable',
        'Simplified underwriting'
      ]),
      basePrice: 750.00,
      minPrice: 350.00,
      maxPrice: 4500.00,
      coverageAmount: 2000000.00,
      minAge: 18,
      maxAge: 55,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'pruterm-65',
      baseCommissionRate: 42.00,
      maxTierLevel: 5,
      commissionEnabled: true,
      isFeatured: true,
      displayOrder: 6
    }
  });

  // ALLIANZ PRODUCTS
  console.log('🏢 Allianz Products...');

  await prisma.product.create({
    data: {
      principalId: allianz.id,
      name: 'Allianz Motor Comprehensive',
      code: 'ALL-MOTOR-001',
      category: 'MOTOR_INSURANCE',
      description: 'Comprehensive motor insurance providing complete protection for your vehicle against accidents, theft, and third-party liabilities.',
      features: JSON.stringify([
        'Own damage coverage',
        'Third party bodily injury and property damage',
        'Theft and fire coverage',
        '24/7 towing service',
        'Windscreen protection',
        'Legal liability to passengers',
        'Free named driver coverage'
      ]),
      basePrice: 1500.00,
      minPrice: 800.00,
      maxPrice: 8000.00,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'allianz-motor-comprehensive',
      baseCommissionRate: 20.00,
      maxTierLevel: 3,
      commissionEnabled: true,
      isFeatured: true,
      displayOrder: 7
    }
  });

  await prisma.product.create({
    data: {
      principalId: allianz.id,
      name: 'Allianz Travel InsurEasy',
      code: 'ALL-TRAVEL-001',
      category: 'TRAVEL_INSURANCE',
      description: 'Comprehensive travel insurance for your overseas trips covering medical emergencies, trip cancellations, and lost baggage.',
      features: JSON.stringify([
        'Medical expenses up to RM500,000',
        'Trip cancellation coverage',
        'Lost baggage compensation',
        'Flight delay benefit',
        'Emergency evacuation',
        'Personal accident coverage',
        '24/7 travel assistance'
      ]),
      basePrice: 180.00,
      minPrice: 50.00,
      maxPrice: 1000.00,
      coverageAmount: 500000.00,
      minAge: 1,
      maxAge: 80,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'allianz-travel-insureasy',
      baseCommissionRate: 30.00,
      maxTierLevel: 3,
      commissionEnabled: true,
      displayOrder: 8
    }
  });

  await prisma.product.create({
    data: {
      principalId: allianz.id,
      name: 'Allianz Personal Accident Plus',
      code: 'ALL-PA-001',
      category: 'PERSONAL_ACCIDENT',
      description: 'Personal accident insurance providing financial protection against accidental death, permanent disability, and medical expenses.',
      features: JSON.stringify([
        'Accidental death benefit up to RM500,000',
        'Permanent disability coverage',
        'Temporary disability weekly benefit',
        'Accidental medical reimbursement',
        'Worldwide coverage 24/7',
        'Covers common transport accidents'
      ]),
      basePrice: 300.00,
      minPrice: 150.00,
      maxPrice: 2000.00,
      coverageAmount: 500000.00,
      minAge: 18,
      maxAge: 70,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'allianz-personal-accident-plus',
      baseCommissionRate: 25.00,
      maxTierLevel: 3,
      commissionEnabled: true,
      displayOrder: 9
    }
  });

  // MANULIFE PRODUCTS
  console.log('🏢 Manulife Products...');

  await prisma.product.create({
    data: {
      principalId: manulife.id,
      name: 'ManuInvest Prime',
      code: 'MAN-INV-001',
      category: 'INVESTMENT_LINKED',
      description: 'Investment-linked plan combining life protection with investment opportunities in diversified funds.',
      features: JSON.stringify([
        'Life insurance protection',
        '10+ investment fund options',
        'Free fund switches annually',
        'Flexible premium payments',
        'Partial withdrawals permitted',
        'Online portfolio tracking'
      ]),
      basePrice: 2800.00,
      minPrice: 1200.00,
      maxPrice: 90000.00,
      coverageAmount: 450000.00,
      minAge: 18,
      maxAge: 65,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'manuinvest-prime',
      baseCommissionRate: 36.00,
      maxTierLevel: 5,
      commissionEnabled: true,
      displayOrder: 10
    }
  });

  await prisma.product.create({
    data: {
      principalId: manulife.id,
      name: 'ManuMedic Premier',
      code: 'MAN-MED-001',
      category: 'MEDICAL_INSURANCE',
      description: 'Premier medical insurance plan offering comprehensive hospitalization coverage with lifetime renewability.',
      features: JSON.stringify([
        'Annual limit RM600,000',
        'Lifetime renewal guaranteed',
        'Private hospital room coverage',
        'Specialist consultation',
        'ICU and coronary care',
        'Cancer treatment benefits',
        'Maternity coverage option'
      ]),
      basePrice: 2800.00,
      minPrice: 1500.00,
      maxPrice: 9000.00,
      coverageAmount: 600000.00,
      minAge: 30,
      maxAge: 75,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'manumedic-premier',
      baseCommissionRate: 30.00,
      maxTierLevel: 4,
      commissionEnabled: true,
      isFeatured: true,
      displayOrder: 11
    }
  });

  // TOKIO MARINE PRODUCTS
  console.log('🏢 Tokio Marine Products...');

  await prisma.product.create({
    data: {
      principalId: tokioMarine.id,
      name: 'Tokio Marine Home Insurance',
      code: 'TM-HOME-001',
      category: 'HOME_INSURANCE',
      description: 'Comprehensive home insurance protecting your property against fire, theft, natural disasters, and other unforeseen events.',
      features: JSON.stringify([
        'Building and contents coverage',
        'Fire and lightning protection',
        'Burglary and theft coverage',
        'Natural disaster protection',
        'Public liability coverage',
        'Alternative accommodation benefit',
        'Replacement cost for contents'
      ]),
      basePrice: 500.00,
      minPrice: 250.00,
      maxPrice: 5000.00,
      coverageAmount: 1000000.00,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'tokio-marine-home-insurance',
      baseCommissionRate: 22.00,
      maxTierLevel: 3,
      commissionEnabled: true,
      displayOrder: 12
    }
  });

  await prisma.product.create({
    data: {
      principalId: tokioMarine.id,
      name: 'Tokio Marine Fire & Property',
      code: 'TM-FIRE-001',
      category: 'FIRE_INSURANCE',
      description: 'Fire insurance providing protection for buildings and contents against fire, lightning, explosion, and related perils.',
      features: JSON.stringify([
        'Fire and lightning damage',
        'Explosion coverage',
        'Aircraft damage protection',
        'Riot and strike coverage',
        'Burst pipes protection',
        'Temporary removal coverage',
        'Debris removal expenses'
      ]),
      basePrice: 400.00,
      minPrice: 200.00,
      maxPrice: 8000.00,
      coverageAmount: 2000000.00,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'tokio-marine-fire-property',
      baseCommissionRate: 18.00,
      maxTierLevel: 3,
      commissionEnabled: true,
      displayOrder: 13
    }
  });

  await prisma.product.create({
    data: {
      principalId: tokioMarine.id,
      name: 'Tokio Marine Motor Plus',
      code: 'TM-MOTOR-001',
      category: 'MOTOR_INSURANCE',
      description: 'Comprehensive motor insurance with extensive coverage and value-added benefits for your vehicle.',
      features: JSON.stringify([
        'Own damage and third party coverage',
        'Theft and fire protection',
        'Windscreen coverage RM500',
        'Legal liability to passengers',
        'Towing assistance 24/7',
        'Rental car reimbursement',
        'Workshop guarantee'
      ]),
      basePrice: 1600.00,
      minPrice: 900.00,
      maxPrice: 7500.00,
      status: 'ACTIVE',
      publishedAt: new Date(),
      slug: 'tokio-marine-motor-plus',
      baseCommissionRate: 20.00,
      maxTierLevel: 3,
      commissionEnabled: true,
      displayOrder: 14
    }
  });

  console.log('\n✅ Products seeding completed!');
  console.log('\n📊 Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🏢 Principals: 5');
  console.log('   • Great Eastern');
  console.log('   • Prudential');
  console.log('   • Allianz');
  console.log('   • Manulife');
  console.log('   • Tokio Marine');
  console.log('\n📦 Products: 14');
  console.log('   • Investment-Linked: 3');
  console.log('   • Medical Insurance: 3');
  console.log('   • Life Insurance: 2');
  console.log('   • Motor Insurance: 2');
  console.log('   • Travel Insurance: 1');
  console.log('   • Personal Accident: 1');
  console.log('   • Home Insurance: 1');
  console.log('   • Fire Insurance: 1');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding principals and products:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
