import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { ADMIN_SESSION_TTL_SECONDS, createAdminSession, isAdminRole, matchesAdminCredentials, verifyAdminSession } from '@/lib/admin-session'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    const secret = process.env.NEXTAUTH_SECRET
    if (!secret) return new NextResponse('Server misconfigured', { status: 500 })
    const audience = (request.headers.get('host') || request.nextUrl.host).toLowerCase()
    const cookie = request.cookies.get('admin-session')?.value
    if (cookie && await verifyAdminSession(cookie, secret, audience)) return NextResponse.next()
    const siteToken = await getToken({ req: request, secret, cookieName: 'next-auth.session-token' })
    if (isAdminRole(siteToken?.role) && siteToken?.adminAudience === audience) return NextResponse.next()
    if (matchesAdminCredentials(request.headers.get('authorization'), process.env)) {
      const response = NextResponse.next()
      response.cookies.set('admin-session', await createAdminSession(secret, audience), {
        httpOnly: true,
        secure: process.env.NEXTAUTH_URL?.startsWith('https://') ?? false,
        sameSite: 'lax',
        path: '/',
        maxAge: ADMIN_SESSION_TTL_SECONDS,
      })
      return response
    }
    return new NextResponse('Unauthorized', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Secure Area"' } })
  }
  if (pathname.startsWith('/account') || pathname.startsWith('/checkout')) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' })
    if (!token) {
      const signIn = new URL('/auth/signin', request.url)
      signIn.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(signIn)
    }
  }
  return NextResponse.next()
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*', '/account/:path*', '/checkout/:path*'] }
