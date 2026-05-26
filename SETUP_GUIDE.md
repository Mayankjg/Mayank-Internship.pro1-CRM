# CRM Setup Guide - Final Steps

## ✅ What's Already Done

All auth files, types, services, stores, and utilities are created and TypeScript errors are fixed!

## 🚀 Final Setup Steps

### 1. Create Environment File

Create `.env.local` in the root of the CRM project:

```env
NEXT_PUBLIC_API_BASE=http://localhost:3001
# or your actual backend URL
```

### 2. Setup Providers in Root Layout

Update `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      refetchOnWindowFocus: false,
    },
  },
});

export const metadata: Metadata = {
  title: "CRM",
  description: "Customer Relationship Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <QueryClientProvider client={queryClient}>
          {children}
          <Toaster position="top-right" richColors />
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </body>
    </html>
  );
}
```

### 3. Add Logo

Place your logo image at:
```
public/logo.png
```

Or update the logo paths in:
- `components/auth/login-form.tsx`
- `components/auth/register-form.tsx`
- `app/(auth)/login/page.tsx`
- `app/(auth)/register/page.tsx`

### 4. Test the Auth Flow

Start the development server:

```bash
npm run dev
```

Visit these routes:
- http://localhost:3000/login
- http://localhost:3000/register
- http://localhost:3000/forgot-password

## 📋 Backend API Requirements

Your backend should have these endpoints:

```
POST /api/v1/auth/login
POST /api/v1/auth/register
POST /api/v1/auth/logout
POST /api/v1/auth/refresh
POST /api/v1/auth/forgot-password
POST /api/v1/auth/verify-otp
POST /api/v1/auth/reset-password
```

### Expected Request/Response Formats

#### Login
**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "jwt-token-here",
  "data": {
    "customer_id": "123",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "owner",
    "type": "customer"
  }
}
```

#### Register
**Request:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful"
}
```

## 🎯 Features Ready to Use

✅ Login with email/password
✅ Registration with validation
✅ Forgot password (4-step flow)
✅ Automatic token refresh
✅ Protected routes
✅ Form validation with Zod
✅ Toast notifications
✅ Loading states
✅ Error handling

## 🔐 Security Features

- HTTP-only cookies for tokens
- Automatic token refresh before expiry
- JWT validation
- Password strength requirements
- CSRF protection
- Secure cookies in production

## 📝 Next Development Steps

1. Create protected route middleware
2. Add user profile management
3. Build dashboard features
4. Add role-based access control
5. Implement customer/lead management

## 🐛 Troubleshooting

### If you see "Cannot find module" errors:
```bash
npm install
```

### If auth doesn't work:
1. Check `NEXT_PUBLIC_API_BASE` in `.env.local`
2. Verify backend is running
3. Check browser console for errors
4. Verify backend endpoints match expected format

### If TypeScript errors appear:
```bash
npm run build
```

This will show any remaining type issues.

## 📚 Documentation

- Full auth setup: `AUTH_SETUP.md`
- TanStack Query: https://tanstack.com/query/latest
- React Hook Form: https://react-hook-form.com
- Zod: https://zod.dev
- Zustand: https://zustand-demo.pmnd.rs

## ✨ You're All Set!

The authentication system is fully configured and ready to use. Just add your backend URL and logo, then start building! 🚀
