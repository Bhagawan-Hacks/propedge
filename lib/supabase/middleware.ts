import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mockprojectid.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'mock_key';

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: any[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const isAuthRoute = pathname.startsWith('/login') ||
                      pathname.startsWith('/signup') ||
                      pathname.startsWith('/reset-password');

  const isAdminRoute = pathname.startsWith('/admin') ||
                       pathname.startsWith('/api/admin');

  const isProtectedRoute = pathname.startsWith('/dashboard') ||
                           pathname.startsWith('/terminal') ||
                           pathname.startsWith('/payouts') ||
                           pathname.startsWith('/certificate') ||
                           isAdminRoute;

  // If supabaseUrl points to mock project, allow access for mock/dev environment
  const isMockEnv = supabaseUrl.includes('mockprojectid');

  // Helper to preserve cookies across Next.js redirects
  const createRedirect = (targetUrl: URL) => {
    const redirectResponse = NextResponse.redirect(targetUrl);
    supabaseResponse.cookies.getAll().forEach(({ name, value, ...options }) => {
      redirectResponse.cookies.set(name, value, options);
    });
    return redirectResponse;
  };

  // Enforce authentication for protected routes
  if (!user && isProtectedRoute && !isMockEnv) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectTo', pathname);
    return createRedirect(url);
  }

  // Enforce strict Role-Based Access Control for Admin routes
  if (isAdminRoute && user && !isMockEnv) {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!profile || profile.role !== 'admin') {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }
        const url = request.nextUrl.clone();
        url.pathname = '/dashboard';
        return createRedirect(url);
      }
    } catch {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Authorization check failed' }, { status: 403 });
      }
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return createRedirect(url);
    }
  }

  // If user is logged in and visits login/signup, redirect to dashboard
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return createRedirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
