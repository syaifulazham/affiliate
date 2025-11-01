import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Creates initial SUPER_ADMIN account
 * Run this once during installation/setup
 * 
 * Usage: npx ts-node prisma/seed-admin.ts
 */
async function createSuperAdmin() {
  console.log('🔐 Checking for existing SUPER_ADMIN...');

  // Check if SUPER_ADMIN already exists
  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' }
  });

  if (existingSuperAdmin) {
    console.log('✅ SUPER_ADMIN already exists:', existingSuperAdmin.email);
    console.log('⏩ Skipping creation.');
    return;
  }

  console.log('🆕 No SUPER_ADMIN found. Creating initial admin account...');

  // Default super admin credentials
  const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || 'admin@yourplatform.com';
  const SUPER_ADMIN_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || 'Admin123!';
  const SUPER_ADMIN_PHONE = process.env.SUPER_ADMIN_PHONE || '+60123456789';

  // Hash password
  const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 12);

  // Create SUPER_ADMIN
  const superAdmin = await prisma.user.create({
    data: {
      email: SUPER_ADMIN_EMAIL,
      phone: SUPER_ADMIN_PHONE,
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      profile: {
        create: {
          firstName: 'Super',
          lastName: 'Admin',
          identificationNo: 'ADMIN000001',
          address1: 'Platform Headquarters',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50000',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'SUPERADMIN'
        }
      }
    },
    include: {
      profile: true,
      referralCode: true
    }
  });

  console.log('\n✅ SUPER_ADMIN created successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Email:', superAdmin.email);
  console.log('🔑 Password:', SUPER_ADMIN_PASSWORD);
  console.log('👤 Role:', superAdmin.role);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n⚠️  IMPORTANT: Change this password immediately after first login!');
  console.log('⚠️  Store credentials securely and delete this output.\n');
}

async function createAgencyAdmin() {
  console.log('\n🏢 Creating AGENCY_ADMIN account...');

  const existingAgencyAdmin = await prisma.user.findFirst({
    where: { role: 'AGENCY_ADMIN' }
  });

  if (existingAgencyAdmin) {
    console.log('✅ AGENCY_ADMIN already exists:', existingAgencyAdmin.email);
    return;
  }

  const AGENCY_EMAIL = process.env.AGENCY_ADMIN_EMAIL || 'agency@yourplatform.com';
  const AGENCY_PASSWORD = process.env.AGENCY_ADMIN_PASSWORD || 'Agency123!';
  const AGENCY_PHONE = process.env.AGENCY_ADMIN_PHONE || '+60123456788';

  const hashedPassword = await bcrypt.hash(AGENCY_PASSWORD, 12);

  const agencyAdmin = await prisma.user.create({
    data: {
      email: AGENCY_EMAIL,
      phone: AGENCY_PHONE,
      password: hashedPassword,
      role: 'AGENCY_ADMIN',
      status: 'ACTIVE',
      profile: {
        create: {
          firstName: 'Agency',
          lastName: 'Administrator',
          identificationNo: 'ADMIN000002',
          address1: 'Agency Office',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50000',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'AGENCYADMIN'
        }
      }
    },
    include: {
      profile: true
    }
  });

  console.log('✅ AGENCY_ADMIN created successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Email:', agencyAdmin.email);
  console.log('🔑 Password:', AGENCY_PASSWORD);
  console.log('👤 Role:', agencyAdmin.role);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

async function main() {
  console.log('🚀 Admin Account Setup\n');

  try {
    await createSuperAdmin();
    await createAgencyAdmin();

    console.log('\n🎉 Admin setup completed!\n');
    console.log('Next steps:');
    console.log('1. Login with super admin credentials');
    console.log('2. Change default passwords');
    console.log('3. Create additional agency admins as needed\n');

  } catch (error) {
    console.error('❌ Admin setup failed:', error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error('❌ Fatal error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
