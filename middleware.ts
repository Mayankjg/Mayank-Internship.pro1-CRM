import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Define route categories
const protectedRoutes = [
  "/dashboard",
  "/leads",
  "/contacts",
  "/pipelines",
  "/products",
  "/tags",
  "/categories",
  "/deals",
  "/settings",
  "/organization",
  "/select-organization"
];

const authRoutes = [
  "/login",
  "/register",
  "/forgot-password"
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if current path matches any protected/auth routes
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname === route || pathname.startsWith(`${route}/`)
  );
  
  const isAuthRoute = authRoutes.some((route) =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  // Get the auth token from cookies
  const token = request.cookies.get("auth_token")?.value;

  // Redirect unauthenticated users to login page
  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users away from auth pages
  if (isAuthRoute && token) {
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
