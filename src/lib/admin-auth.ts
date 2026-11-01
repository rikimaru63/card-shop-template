import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isAdminRole, matchesAdminCredentials, verifyAdminSession } from '@/lib/admin-session'

export async function isAdminAuthorized(request: NextRequest): Promise<boolean> {
  const audience = (request.headers.get('host') || request.nextUrl.host).toLowerCase()
  const secret = process.env.NEXTAUTH_SECRET
  const cookie = request.cookies.get('admin-session')?.value
  if (secret && cookie && await verifyAdminSession(cookie, secret, audience)) return true
  const session = await getServerSession(authOptions)
  if (isAdminRole(session?.user?.role) && session?.user?.adminAudience === audience) return true
  return matchesAdminCredentials(request.headers.get('authorization'), process.env)
}
