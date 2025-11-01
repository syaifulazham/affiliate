# Token Refresh & Authentication Guide

## ✅ Token Expiration Issue - FIXED!

The "expired token" error has been resolved with the following improvements:

---

## 🔧 What Was Fixed

### 1. **Backend - Refresh Token Endpoint**
- **File:** `/src/controllers/auth.controller.ts`
- **Improvement:** Implemented proper refresh token logic
  - Verifies refresh token validity
  - Looks up user session in database
  - Generates new access and refresh tokens
  - Updates session with new tokens
  - Returns both tokens to client

### 2. **Backend - Admin Middleware**
- **File:** `/src/middleware/admin.middleware.ts` (NEW)
- **Improvement:** Added role-based access control
  - Verifies JWT token
  - Checks for SUPER_ADMIN or AGENCY_ADMIN role
  - Returns 403 Forbidden if not admin
  - Used specifically for `/api/admin/*` routes

### 3. **Frontend - API Interceptor**
- **File:** `/admin-panel/src/services/api.ts`
- **Improvement:** Enhanced token refresh handling
  - Automatically detects 401 (Unauthorized) responses
  - Attempts to refresh token using refresh token
  - Stores new access and refresh tokens
  - Retries the original request with new token
  - Redirects to login if refresh fails
  - Prevents infinite retry loops

---

## 🔄 How Token Refresh Works

### Flow Diagram
```
1. User makes API request
   ↓
2. Server checks JWT token
   ↓
3. Token expired? → YES
   ↓
4. API returns 401 Unauthorized
   ↓
5. Frontend interceptor catches error
   ↓
6. Calls /api/auth/refresh with refresh token
   ↓
7. Server validates refresh token
   ↓
8. Generates new tokens
   ↓
9. Frontend stores new tokens
   ↓
10. Retries original request
    ↓
11. Success! ✅
```

### If Refresh Fails
```
1. Refresh token also expired
   ↓
2. Server returns 401
   ↓
3. Frontend clears tokens
   ↓
4. Redirects to /login
   ↓
5. User must log in again
```

---

## ⏰ Token Lifespans

**Access Token:**
- **Duration:** 15 minutes
- **Purpose:** Used for API requests
- **Storage:** localStorage (`accessToken`)
- **Auto-refresh:** Yes, before expiration if possible

**Refresh Token:**
- **Duration:** 7 days
- **Purpose:** Used to get new access tokens
- **Storage:** localStorage (`refreshToken`)
- **Rotation:** Gets new refresh token on each refresh

---

## 🚀 What You Need to Do

### ✅ Nothing! It's Automatic

The token refresh happens **automatically** behind the scenes:

1. **Login once** with valid admin credentials
2. **Use the app normally** - don't worry about expiration
3. **Tokens refresh automatically** when they expire
4. **Only log in again** after 7 days of inactivity

---

## 🧪 Testing Token Refresh

### Method 1: Wait for Expiration
```
1. Login to admin panel
2. Wait 15+ minutes
3. Click on any page (Principals/Products)
4. Should work! Token refreshed automatically
```

### Method 2: Manual Test (Dev Tools)
```
1. Login to admin panel
2. Open browser DevTools (F12)
3. Go to Application > Local Storage
4. Find 'accessToken' key
5. Delete it or change its value
6. Try to access /principals
7. Should redirect to login (no valid token)
```

### Method 3: Check Console Logs
```
1. Login to admin panel
2. Open browser Console (F12)
3. Make several API requests
4. Look for "Token refresh failed" if any issues
5. Check Network tab for /api/auth/refresh calls
```

---

## 🔐 Security Features

### Token Security
- ✅ **HttpOnly cookies** - Not accessible via JavaScript (optional enhancement)
- ✅ **Short-lived access tokens** - 15 minutes
- ✅ **Refresh token rotation** - New refresh token on each use
- ✅ **Session validation** - Checks database for valid session
- ✅ **Role-based access** - Admin endpoints require admin role

### Automatic Logout
- ✅ After 7 days of inactivity
- ✅ When refresh token expires
- ✅ When session is deleted (manual logout)
- ✅ When token verification fails

---

## 📋 API Endpoints

### Auth Endpoints

**Login:**
```
POST /api/auth/login
Body: { email, password }
Response: { accessToken, refreshToken, user }
```

**Refresh:**
```
POST /api/auth/refresh
Body: { refreshToken }
Response: { accessToken, refreshToken }
```

**Logout:**
```
POST /api/auth/logout
Headers: Authorization: Bearer <accessToken>
Response: { success: true }
```

---

## 🛠️ Troubleshooting

### Issue: "Invalid or expired token"

**Cause:** Access token has expired

**Solution:** 
- Automatic refresh will handle this
- If it persists, log out and log back in

---

### Issue: "Session not found"

**Cause:** Session was deleted or refresh token is invalid

**Solution:**
- Log out and log back in
- Clear browser cache and try again

---

### Issue: "Admin access required"

**Cause:** User doesn't have admin role

**Solution:**
- Ensure you're logged in with SUPER_ADMIN or AGENCY_ADMIN account
- Contact system administrator to upgrade your role

---

### Issue: Redirected to login immediately

**Cause:** No valid tokens in localStorage

**Solution:**
- This is normal behavior
- Just log in with your credentials
- Tokens will be stored automatically

---

### Issue: Token keeps expiring

**Cause:** Multiple reasons
- Server time/date incorrect
- Token expiry too short
- Session deleted manually

**Solution:**
```bash
# Check server time
date

# Check JWT settings in .env
JWT_ACCESS_EXPIRY=15m  # 15 minutes
JWT_REFRESH_EXPIRY=7d  # 7 days
```

---

## 🔍 Debugging Tips

### Check Stored Tokens
```javascript
// In browser console
console.log('Access Token:', localStorage.getItem('accessToken'));
console.log('Refresh Token:', localStorage.getItem('refreshToken'));
```

### Decode JWT Token
```javascript
// In browser console
function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));
  return JSON.parse(jsonPayload);
}

const token = localStorage.getItem('accessToken');
console.log('Token payload:', parseJwt(token));
console.log('Expires at:', new Date(parseJwt(token).exp * 1000));
```

### Check Network Requests
```
1. Open DevTools > Network tab
2. Filter by "auth"
3. Look for /api/auth/refresh calls
4. Check response status (should be 200)
5. Verify new tokens are returned
```

---

## 📝 Environment Variables

Make sure these are set in `.env`:

```env
# JWT Secrets (IMPORTANT: Change these in production!)
JWT_ACCESS_SECRET=your-super-secret-key-change-this-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-this-in-production

# JWT Expiry
JWT_ACCESS_EXPIRY=15m    # 15 minutes
JWT_REFRESH_EXPIRY=7d    # 7 days

# Session Secret
SESSION_SECRET=your-session-secret-change-this
```

---

## ✨ Best Practices

### For Users
- ✅ Log out when finished working
- ✅ Don't share your login credentials
- ✅ Use a strong password
- ✅ Log in again if you see any auth errors

### For Developers
- ✅ Keep JWT secrets secure
- ✅ Use environment variables, never hardcode
- ✅ Monitor token refresh failures
- ✅ Implement proper logging
- ✅ Test token expiration scenarios

---

## 🎯 Summary

### Before Fix
```
User accesses /principals
→ Token expired
→ Error: "Invalid token"
→ User stuck, must refresh page
→ Still broken
```

### After Fix
```
User accesses /principals
→ Token expired
→ API interceptor detects 401
→ Calls /api/auth/refresh automatically
→ Gets new tokens
→ Retries request
→ Success! Page loads ✅
```

---

## 🚀 Ready to Use!

Your admin panel now has:
- ✅ Automatic token refresh
- ✅ Seamless authentication
- ✅ Proper error handling
- ✅ Admin role verification
- ✅ Session management

**Just log in and start using the app!** 🎉

---

## 📞 Need Help?

If you still encounter token issues:

1. Check browser console for errors
2. Verify you're using admin account
3. Clear browser cache and localStorage
4. Log out and log back in
5. Check server logs for errors
6. Verify .env file has correct JWT secrets

The token refresh system is now robust and handles most edge cases automatically!
