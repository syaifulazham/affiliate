import { Router } from 'express';
import passport from '../config/passport.config';
import { authController } from '../controllers/auth.controller';
import { generateAccessToken, generateRefreshToken } from '../config/jwt.config';

const router = Router();

// Standard auth routes
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/logout', authController.logout.bind(authController));
router.post('/refresh', authController.refresh.bind(authController));

// Google OAuth routes
router.get('/google', (req, res, next) => {
  // Get referral code from query parameter
  const referralCode = req.query.ref as string;
  
  // Store in session or pass via state parameter
  if (referralCode) {
    // Encode referral code in state to pass through OAuth flow
    const state = Buffer.from(JSON.stringify({ ref: referralCode })).toString('base64');
    passport.authenticate('google', {
      scope: ['profile', 'email'],
      state: state
    })(req, res, next);
  } else {
    passport.authenticate('google', {
      scope: ['profile', 'email']
    })(req, res, next);
  }
});

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login?error=oauth_failed' }),
  (req, res) => {
    const user = req.user as any;
    
    if (!user) {
      return res.redirect('/auth-callback?error=authentication_failed');
    }

    // Generate JWT tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Redirect to public callback page with tokens
    res.redirect(`/auth-callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
  }
);

// Facebook OAuth routes
router.get('/facebook', (req, res, next) => {
  // Get referral code from query parameter
  const referralCode = req.query.ref as string;
  
  // Store in session or pass via state parameter
  if (referralCode) {
    // Encode referral code in state to pass through OAuth flow
    const state = Buffer.from(JSON.stringify({ ref: referralCode })).toString('base64');
    passport.authenticate('facebook', {
      scope: ['email'],
      state: state
    })(req, res, next);
  } else {
    passport.authenticate('facebook', {
      scope: ['email']
    })(req, res, next);
  }
});

router.get('/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: '/login?error=oauth_failed' }),
  (req, res) => {
    const user = req.user as any;
    
    if (!user) {
      return res.redirect('/auth-callback?error=authentication_failed');
    }

    // Generate JWT tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Redirect to public callback page with tokens
    res.redirect(`/auth-callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
  }
);

export default router;
