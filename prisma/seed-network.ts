import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding referral network...');

  // Hash password for all users
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Level 0 - Top Leader (no sponsor)
  const topLeader = await prisma.user.create({
    data: {
      email: 'leader@example.com',
      phone: '+60111111111',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      profile: {
        create: {
          firstName: 'Alex',
          lastName: 'Johnson',
          dateOfBirth: new Date('1985-03-15'),
          gender: 'MALE',
          identificationNo: '850315-14-5678',
          address1: '123 Jalan Ampang',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50450',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'ALEX2024',
          isActive: true
        }
      }
    }
  });

  // Level 1 - Direct referrals of top leader (3 people)
  const level1_1 = await prisma.user.create({
    data: {
      email: 'sarah.tan@example.com',
      phone: '+60129876543',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: topLeader.id,
      profile: {
        create: {
          firstName: 'Sarah',
          lastName: 'Tan',
          dateOfBirth: new Date('1990-07-22'),
          identificationNo: '900722-14-1234',
          gender: 'FEMALE',
          
          address1: '45 Jalan Sultan Ismail',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50250',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'SARAH123',
          isActive: true
        }
      }
    }
  });

  const level1_2 = await prisma.user.create({
    data: {
      email: 'michael.lee@example.com',
      phone: '+60187654321',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: topLeader.id,
      profile: {
        create: {
          firstName: 'Michael',
          lastName: 'Lee',
          dateOfBirth: new Date('1988-11-30'),
          identificationNo: '881130-14-5678',
          gender: 'MALE',
          
          address1: '789 Jalan Bukit Bintang',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '55100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'MIKE2024',
          isActive: true
        }
      }
    }
  });

  const level1_3 = await prisma.user.create({
    data: {
      email: 'priya.kumar@example.com',
      phone: '+60167891234',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'PENDING_VERIFICATION',
      emailVerified: false,
      referredById: topLeader.id,
      profile: {
        create: {
          firstName: 'Priya',
          lastName: 'Kumar',
          dateOfBirth: new Date('1992-05-18'),
          identificationNo: '920518-14-9012',
          gender: 'FEMALE',
          
          address1: '12 Jalan Tun Razak',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50400',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'PRIYA2024',
          isActive: true
        }
      }
    }
  });

  // Level 2 - Sarah's team (4 people)
  const level2_1 = await prisma.user.create({
    data: {
      email: 'david.wong@example.com',
      phone: '+60145678901',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level1_1.id,
      profile: {
        create: {
          firstName: 'David',
          lastName: 'Wong',
          dateOfBirth: new Date('1993-09-10'),
          identificationNo: '930910-14-3456',
          gender: 'MALE',
          
          address1: '56 Jalan Raja Chulan',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50200',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'DAVID456',
          isActive: true
        }
      }
    }
  });

  const level2_2 = await prisma.user.create({
    data: {
      email: 'emily.chan@example.com',
      phone: '+60198765432',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level1_1.id,
      profile: {
        create: {
          firstName: 'Emily',
          lastName: 'Chan',
          dateOfBirth: new Date('1991-12-05'),
          identificationNo: '911205-14-7890',
          gender: 'FEMALE',
          
          address1: '234 Jalan Imbi',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '55100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'EMILY789',
          isActive: true
        }
      }
    }
  });

  const level2_3 = await prisma.user.create({
    data: {
      email: 'ryan.lim@example.com',
      phone: '+60176543210',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level1_1.id,
      profile: {
        create: {
          firstName: 'Ryan',
          lastName: 'Lim',
          dateOfBirth: new Date('1994-04-25'),
          identificationNo: '940425-14-1122',
          gender: 'MALE',
          
          address1: '89 Jalan Alor',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50200',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'RYAN2024',
          isActive: true
        }
      }
    }
  });

  const level2_4 = await prisma.user.create({
    data: {
      email: 'lisa.ng@example.com',
      phone: '+60134567890',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'INACTIVE',
      emailVerified: true,
      referredById: level1_1.id,
      profile: {
        create: {
          firstName: 'Lisa',
          lastName: 'Ng',
          dateOfBirth: new Date('1989-08-14'),
          identificationNo: '890814-14-3344',
          gender: 'FEMALE',
          
          address1: '67 Jalan P. Ramlee',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50250',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'LISA2024',
          isActive: false
        }
      }
    }
  });

  // Level 2 - Michael's team (2 people)
  const level2_5 = await prisma.user.create({
    data: {
      email: 'kevin.tan@example.com',
      phone: '+60156789012',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level1_2.id,
      profile: {
        create: {
          firstName: 'Kevin',
          lastName: 'Tan',
          dateOfBirth: new Date('1995-01-20'),
          identificationNo: '950120-14-5566',
          gender: 'MALE',
          
          address1: '45 Jalan Pudu',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '55100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'KEVIN123',
          isActive: true
        }
      }
    }
  });

  const level2_6 = await prisma.user.create({
    data: {
      email: 'amanda.goh@example.com',
      phone: '+60189012345',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level1_2.id,
      profile: {
        create: {
          firstName: 'Amanda',
          lastName: 'Goh',
          dateOfBirth: new Date('1996-06-08'),
          identificationNo: '960608-14-7788',
          gender: 'FEMALE',
          
          address1: '123 Jalan Changkat',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50200',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'AMANDA99',
          isActive: true
        }
      }
    }
  });

  // Level 3 - David's team (3 people)
  const level3_1 = await prisma.user.create({
    data: {
      email: 'jason.liew@example.com',
      phone: '+60123450987',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level2_1.id,
      profile: {
        create: {
          firstName: 'Jason',
          lastName: 'Liew',
          dateOfBirth: new Date('1997-03-12'),
          identificationNo: '970312-14-9900',
          gender: 'MALE',
          
          address1: '78 Jalan Petaling',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '50000',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'JASON777',
          isActive: true
        }
      }
    }
  });

  const level3_2 = await prisma.user.create({
    data: {
      email: 'nicole.teo@example.com',
      phone: '+60198761234',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level2_1.id,
      profile: {
        create: {
          firstName: 'Nicole',
          lastName: 'Teo',
          dateOfBirth: new Date('1998-11-28'),
          identificationNo: '981128-14-1111',
          gender: 'FEMALE',
          
          address1: '90 Jalan Hang Tuah',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '55100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'NICOLE88',
          isActive: true
        }
      }
    }
  });

  const level3_3 = await prisma.user.create({
    data: {
      email: 'brian.ong@example.com',
      phone: '+60145679876',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'SUSPENDED',
      emailVerified: true,
      referredById: level2_1.id,
      profile: {
        create: {
          firstName: 'Brian',
          lastName: 'Ong',
          dateOfBirth: new Date('1987-07-19'),
          identificationNo: '870719-14-2222',
          gender: 'MALE',
          
          address1: '34 Jalan Maarof',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '59100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'BRIAN555',
          isActive: false
        }
      }
    }
  });

  // Level 3 - Emily's team (2 people)
  const level3_4 = await prisma.user.create({
    data: {
      email: 'sophia.koh@example.com',
      phone: '+60176540123',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level2_2.id,
      profile: {
        create: {
          firstName: 'Sophia',
          lastName: 'Koh',
          dateOfBirth: new Date('1999-02-14'),
          identificationNo: '990214-14-3333',
          gender: 'FEMALE',
          
          address1: '56 Jalan Bangsar',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '59100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'SOPHIA22',
          isActive: true
        }
      }
    }
  });

  const level3_5 = await prisma.user.create({
    data: {
      email: 'daniel.chong@example.com',
      phone: '+60187659876',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'PENDING_VERIFICATION',
      emailVerified: false,
      referredById: level2_2.id,
      profile: {
        create: {
          firstName: 'Daniel',
          lastName: 'Chong',
          dateOfBirth: new Date('2000-10-05'),
          identificationNo: '001005-14-4444',
          gender: 'MALE',
          
          address1: '12 Jalan Telawi',
          city: 'Kuala Lumpur',
          state: 'WP_KUALA_LUMPUR',
          postcode: '59100',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'DANIEL00',
          isActive: true
        }
      }
    }
  });

  // Level 3 - Kevin's team (1 person)
  const level3_6 = await prisma.user.create({
    data: {
      email: 'rachel.yap@example.com',
      phone: '+60134561234',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level2_5.id,
      profile: {
        create: {
          firstName: 'Rachel',
          lastName: 'Yap',
          dateOfBirth: new Date('1995-09-23'),
          identificationNo: '950923-14-5555',
          gender: 'FEMALE',
          
          address1: '89 Jalan Damansara',
          city: 'Petaling Jaya',
          state: 'SELANGOR',
          postcode: '47301',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'RACHEL95',
          isActive: true
        }
      }
    }
  });

  // Level 4 - Jason's team (2 people)
  await prisma.user.create({
    data: {
      email: 'tom.lau@example.com',
      phone: '+60156784321',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level3_1.id,
      profile: {
        create: {
          firstName: 'Tom',
          lastName: 'Lau',
          dateOfBirth: new Date('2001-04-17'),
          identificationNo: '010417-14-6666',
          gender: 'MALE',
          
          address1: '45 Jalan SS2',
          city: 'Petaling Jaya',
          state: 'SELANGOR',
          postcode: '47300',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'TOM2024',
          isActive: true
        }
      }
    }
  });

  await prisma.user.create({
    data: {
      email: 'grace.lim@example.com',
      phone: '+60198765678',
      password: hashedPassword,
      role: 'AFFILIATE_MEMBER',
      status: 'ACTIVE',
      emailVerified: true,
      referredById: level3_1.id,
      profile: {
        create: {
          firstName: 'Grace',
          lastName: 'Lim',
          dateOfBirth: new Date('2002-12-30'),
          identificationNo: '021230-14-7777',
          gender: 'FEMALE',
          
          address1: '78 Jalan SS15',
          city: 'Subang Jaya',
          state: 'SELANGOR',
          postcode: '47500',
          country: 'Malaysia'
        }
      },
      referralCode: {
        create: {
          code: 'GRACE22',
          isActive: true
        }
      }
    }
  });

  console.log('✅ Referral network seeded successfully!');
  console.log('\n📊 Network Structure:');
  console.log('Level 0 (Top): 1 member (Alex Johnson)');
  console.log('Level 1: 3 members (Sarah, Michael, Priya)');
  console.log('Level 2: 6 members');
  console.log('Level 3: 6 members');
  console.log('Level 4: 2 members');
  console.log('Total: 18 members\n');
  console.log('🔐 All users password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding network:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
