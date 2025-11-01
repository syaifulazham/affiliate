# Insurance Affiliate Platform - Admin Panel

Modern, responsive admin panel for managing the Insurance Affiliate Platform.

---

## 🎨 Features

✅ **Secure Authentication** - Admin-only login (no OAuth)  
✅ **Modern UI** - Built with React + TypeScript + TailwindCSS  
✅ **Responsive Design** - Works on all devices  
✅ **State Management** - Zustand for global state  
✅ **Protected Routes** - Role-based access control  
✅ **Beautiful Dashboard** - Stats, charts, quick actions  
✅ **Token Management** - JWT with auto-refresh  

---

## 📦 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **TailwindCSS** - Utility-first CSS
- **React Router** - Routing
- **Zustand** - State management
- **Axios** - HTTP client
- **Lucide React** - Beautiful icons

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd admin-panel
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Start Development Server

```bash
npm run dev
```

Visit: **http://localhost:5173**

---

## 📁 Project Structure

```
admin-panel/
├── src/
│   ├── components/          # Reusable components
│   ├── pages/              # Page components
│   │   ├── LoginPage.tsx   # Login page
│   │   └── DashboardPage.tsx
│   ├── services/           # API services
│   │   └── api.ts          # API client
│   ├── store/              # State management
│   │   └── authStore.ts    # Auth state
│   ├── types/              # TypeScript types
│   │   └── auth.ts
│   ├── styles/             # Global styles
│   │   └── index.css
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## 🔐 Authentication

### Login Credentials

Use the admin account created by the seed script:

```
Email: azham@bytesforge.net
Password: ChangeMe123!
```

**⚠️ Change password after first login!**

### How It Works

1. User enters email/password
2. API validates credentials
3. Server returns JWT tokens (access + refresh)
4. Tokens stored in localStorage
5. Access token sent with every request
6. Auto-refresh when access token expires

### Security Features

✅ Admin-only access (no OAuth for admins)  
✅ JWT with short-lived access tokens (15 min)  
✅ Automatic token refresh  
✅ Protected routes  
✅ Session management  

---

## 📱 Pages

### 1. Login Page (`/login`)

- Modern gradient design
- Email/password form
- Error handling
- Loading states
- Responsive layout

**Features:**
- Input validation
- Error messages
- Loading spinner
- Security note about OAuth

### 2. Dashboard (`/dashboard`)

- Welcome message
- Statistics cards
  - Total Users
  - Active Products
  - Total Commissions
  - Revenue
- Quick action buttons
- Recent activity feed

**Features:**
- Real-time stats (mocked)
- Trend indicators
- Quick navigation
- Activity timeline
- User profile menu
- Logout button

---

## 🎨 UI Components

### Stat Card
```tsx
<StatCard
  title="Total Users"
  value="1,234"
  icon={<Users />}
  trend="+12%"
  trendUp={true}
/>
```

### Quick Action Button
```tsx
<QuickActionButton
  icon={<Settings />}
  label="Settings"
  description="Platform configuration"
/>
```

### Activity Item
```tsx
<ActivityItem
  title="New user registered"
  description="John Doe joined as affiliate member"
  time="5 minutes ago"
/>
```

---

## 🛠️ Development

### Available Scripts

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Adding New Pages

1. Create page component in `src/pages/`
2. Add route in `src/App.tsx`
3. Wrap with `<ProtectedRoute>` if auth required

Example:
```tsx
<Route
  path="/users"
  element={
    <ProtectedRoute>
      <UsersPage />
    </ProtectedRoute>
  }
/>
```

### State Management

Use Zustand for global state:

```tsx
// src/store/usersStore.ts
import { create } from 'zustand';

export const useUsersStore = create((set) => ({
  users: [],
  fetchUsers: async () => {
    const users = await apiService.getApi().get('/users');
    set({ users: users.data });
  },
}));
```

---

## 🔌 API Integration

### API Service

Located in `src/services/api.ts`:

```typescript
import { apiService } from '../services/api';

// Make authenticated request
const response = await apiService.getApi().get('/users');
```

### Endpoints Used

- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token

### Adding New Endpoints

```typescript
// src/services/api.ts
async getUsers() {
  const response = await this.api.get('/users');
  return response.data;
}

// Usage
const users = await apiService.getUsers();
```

---

## 🎨 Styling

### TailwindCSS

Utility-first CSS framework. Use classes directly:

```tsx
<div className="bg-white rounded-lg shadow-sm p-6">
  <h3 className="text-lg font-semibold text-gray-900">Title</h3>
</div>
```

### Custom Colors

Defined in `tailwind.config.js`:

```javascript
colors: {
  primary: {
    50: '#f0f9ff',
    600: '#0284c7',
    700: '#0369a1',
  }
}
```

### Global Styles

Located in `src/styles/index.css`:

```css
@layer components {
  .btn-primary {
    @apply bg-primary-600 text-white hover:bg-primary-700;
  }
}
```

---

## 🚀 Production Build

### Build

```bash
npm run build
```

Output: `dist/` folder

### Deploy

Deploy the `dist/` folder to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Your own server

### Environment Variables

Update `.env.production`:

```env
VITE_API_URL=https://api.yourplatform.com/api
```

---

## 🔧 Configuration

### Vite Config (`vite.config.ts`)

```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

### TypeScript Config (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "jsx": "react-jsx",
    "moduleResolution": "bundler",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## 📝 TODO / Future Enhancements

- [ ] User management page
- [ ] Product management page
- [ ] Commission approval page
- [ ] Payout management page
- [ ] Analytics dashboard
- [ ] Settings page
- [ ] Notifications system
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Export functionality
- [ ] Advanced filters
- [ ] Real-time updates (WebSocket)

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Use different port
npm run dev -- --port 3001
```

### API Connection Issues

1. Verify backend is running on port 3000
2. Check `.env` file has correct `VITE_API_URL`
3. Check CORS configuration on backend

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Resources

- [React Docs](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)
- [React Router](https://reactrouter.com/)
- [Zustand](https://zustand-demo.pmnd.rs/)

---

## 👥 For Agency Admins

### First Login

1. Navigate to http://localhost:5173/login
2. Enter your credentials (from seed script)
3. You'll be redirected to dashboard
4. **Change your password immediately!**

### Features Available

As an **AGENCY_ADMIN**, you can:
- View platform statistics
- Manage affiliates
- Manage products and commissions
- Approve payouts
- Generate reports

As a **SUPER_ADMIN**, you have additional access to:
- Create other agency admins
- System configuration
- All platform data

---

**Ready to start managing your affiliate platform!** 🎉
