/**
 * Auth utility functions
 */

/**
 * Check if user is authenticated and has valid token
 */
export const checkAuthStatus = (): boolean => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  
  return !!(accessToken && refreshToken);
};

/**
 * Clear all auth data and redirect to login
 */
export const clearAuthAndRedirect = (): void => {
  console.log('Clearing auth data and redirecting to login...');
  
  // Clear all localStorage
  localStorage.clear();
  
  // Redirect to login
  window.location.href = '/login';
};

/**
 * Handle authentication errors
 */
export const handleAuthError = (error: any): void => {
  const errorMessage = error?.response?.data?.error?.message || error?.message || '';
  const errorCode = error?.response?.data?.error?.code || '';
  
  // Check if it's an authentication error
  const isAuthError = 
    error?.response?.status === 401 ||
    error?.response?.status === 403 ||
    errorCode === 'INVALID_TOKEN' ||
    errorCode === 'UNAUTHORIZED' ||
    errorMessage.includes('Invalid or expired token') ||
    errorMessage.includes('expired token') ||
    errorMessage.includes('token');
  
  if (isAuthError) {
    clearAuthAndRedirect();
  }
};

/**
 * Decode JWT token (without verification)
 */
export const decodeToken = (token: string): any => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) {
      return true;
    }
    
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

/**
 * Validate stored tokens
 */
export const validateStoredTokens = (): boolean => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  
  if (!accessToken || !refreshToken) {
    return false;
  }
  
  // Check if refresh token is expired
  if (isTokenExpired(refreshToken)) {
    console.log('Refresh token expired, clearing auth...');
    clearAuthAndRedirect();
    return false;
  }
  
  return true;
};
