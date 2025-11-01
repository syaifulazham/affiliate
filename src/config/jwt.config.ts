import jwt, { SignOptions } from 'jsonwebtoken';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export const generateAccessToken = (user: any): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  const secret = process.env.JWT_ACCESS_SECRET || 'default-secret-change-this';

  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m'
  });
};

export const generateRefreshToken = (user: any): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  const secret = process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-this';

  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d'
  });
};

export const verifyAccessToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_ACCESS_SECRET || 'default-secret-change-this';
  return jwt.verify(token, secret) as JWTPayload;
};

export const verifyRefreshToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-this';
  return jwt.verify(token, secret) as JWTPayload;
};
