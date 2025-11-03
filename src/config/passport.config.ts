import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Generate unique referral code
function generateReferralCode(firstName: string, lastName: string): string {
  const prefix = (firstName.substring(0, 2) + lastName.substring(0, 2)).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return prefix + random;
}

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { profile: true }
    });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/auth/google/callback',
        passReqToCallback: true, // Enable request in callback
      },
      async (req: any, accessToken, refreshToken, profile, done) => {
        try {
          // Extract referral code from state parameter
          let referralCode: string | undefined;
          const state = req.query?.state;
          if (state) {
            try {
              const decoded = JSON.parse(Buffer.from(state, 'base64').toString());
              referralCode = decoded.ref;
            } catch (e) {
              // Invalid state, ignore
            }
          }

          // Validate referral code if provided
          let referrerUserId: string | undefined;
          if (referralCode) {
            const referrer = await prisma.referralCode.findUnique({
              where: { code: referralCode }
            });
            if (referrer) {
              referrerUserId = referrer.userId;
            }
          }
          // Check if user exists
          let user = await prisma.user.findUnique({
            where: { email: profile.emails?.[0].value.toLowerCase() },
            include: { profile: true, referralCode: true }
          });

          if (user) {
            // User exists - check if they're allowed to use OAuth
            if (user.role === 'SUPER_ADMIN' || user.role === 'AGENCY_ADMIN') {
              return done(null, false, { message: 'Admin accounts cannot use OAuth login' });
            }

            // Update OAuth info
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                googleId: profile.id,
                lastLoginAt: new Date()
              },
              include: { profile: true, referralCode: true }
            });

            return done(null, user);
          }

          // Create new user with OAuth
          const names = profile.displayName?.split(' ') || ['', ''];
          const firstName = names[0] || 'User';
          const lastName = names.slice(1).join(' ') || 'Name';

          // Generate unique referral code
          let newReferralCode = generateReferralCode(firstName, lastName);
          let codeExists = await prisma.referralCode.findUnique({
            where: { code: newReferralCode }
          });
          
          while (codeExists) {
            newReferralCode = generateReferralCode(firstName, lastName);
            codeExists = await prisma.referralCode.findUnique({
              where: { code: newReferralCode }
            });
          }

          // Generate unique placeholder phone for OAuth users
          // Format: +60{timestamp}{random} - user must update in profile
          const uniquePhone = `+60${Date.now()}${Math.floor(Math.random() * 1000)}`;
          
          // Generate unique placeholder identification number
          const uniqueIdentificationNo = `OAUTH-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

          user = await prisma.user.create({
            data: {
              email: profile.emails?.[0].value.toLowerCase() || '',
              phone: uniquePhone, // Unique placeholder - user must complete profile
              googleId: profile.id,
              role: 'AFFILIATE_MEMBER',
              status: 'PENDING_VERIFICATION',
              password: '', // No password for OAuth users
              referredById: referrerUserId, // Link to referrer if provided
              profile: {
                create: {
                  firstName,
                  lastName,
                  identificationType: 'PASSPORT',
                  identificationNo: uniqueIdentificationNo,
                  address1: 'PENDING',
                  city: 'PENDING',
                  state: 'WP_KUALA_LUMPUR',
                  postcode: '00000',
                  country: 'Malaysia'
                }
              },
              referralCode: {
                create: {
                  code: newReferralCode
                }
              }
            },
            include: { profile: true, referralCode: true }
          });

          return done(null, user);
        } catch (error) {
          return done(error as Error, undefined);
        }
      }
    )
  );
}

// Facebook OAuth Strategy
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:3000/api/auth/facebook/callback',
        profileFields: ['id', 'emails', 'name'],
        passReqToCallback: true, // Enable request in callback
      },
      async (req: any, accessToken, refreshToken, profile, done) => {
        try {
          // Extract referral code from state parameter
          let referralCode: string | undefined;
          const state = req.query?.state;
          if (state) {
            try {
              const decoded = JSON.parse(Buffer.from(state, 'base64').toString());
              referralCode = decoded.ref;
            } catch (e) {
              // Invalid state, ignore
            }
          }

          // Validate referral code if provided
          let referrerUserId: string | undefined;
          if (referralCode) {
            const referrer = await prisma.referralCode.findUnique({
              where: { code: referralCode }
            });
            if (referrer) {
              referrerUserId = referrer.userId;
            }
          }
          // Check if user exists
          let user = await prisma.user.findUnique({
            where: { email: profile.emails?.[0].value.toLowerCase() },
            include: { profile: true, referralCode: true }
          });

          if (user) {
            // User exists - check if they're allowed to use OAuth
            if (user.role === 'SUPER_ADMIN' || user.role === 'AGENCY_ADMIN') {
              return done(null, false, { message: 'Admin accounts cannot use OAuth login' });
            }

            // Update OAuth info
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                facebookId: profile.id,
                lastLoginAt: new Date()
              },
              include: { profile: true, referralCode: true }
            });

            return done(null, user);
          }

          // Create new user with OAuth
          const firstName = profile.name?.givenName || 'User';
          const lastName = profile.name?.familyName || 'Name';

          // Generate unique referral code
          let newReferralCode = generateReferralCode(firstName, lastName);
          let codeExists = await prisma.referralCode.findUnique({
            where: { code: newReferralCode }
          });
          
          while (codeExists) {
            newReferralCode = generateReferralCode(firstName, lastName);
            codeExists = await prisma.referralCode.findUnique({
              where: { code: newReferralCode }
            });
          }

          // Generate unique placeholder phone for OAuth users
          // Format: +60{timestamp}{random} - user must update in profile
          const uniquePhone = `+60${Date.now()}${Math.floor(Math.random() * 1000)}`;
          
          // Generate unique placeholder identification number
          const uniqueIdentificationNo = `OAUTH-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

          user = await prisma.user.create({
            data: {
              email: profile.emails?.[0].value.toLowerCase() || '',
              phone: uniquePhone, // Unique placeholder - user must complete profile
              facebookId: profile.id,
              role: 'AFFILIATE_MEMBER',
              status: 'PENDING_VERIFICATION',
              password: '', // No password for OAuth users
              referredById: referrerUserId, // Link to referrer if provided
              profile: {
                create: {
                  firstName,
                  lastName,
                  identificationType: 'PASSPORT',
                  identificationNo: uniqueIdentificationNo,
                  address1: 'PENDING',
                  city: 'PENDING',
                  state: 'WP_KUALA_LUMPUR',
                  postcode: '00000',
                  country: 'Malaysia'
                }
              },
              referralCode: {
                create: {
                  code: newReferralCode
                }
              }
            },
            include: { profile: true, referralCode: true }
          });

          return done(null, user);
        } catch (error) {
          return done(error as Error, undefined);
        }
      }
    )
  );
}

export default passport;
