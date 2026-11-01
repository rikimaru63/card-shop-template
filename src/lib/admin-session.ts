import { decode, encode } from 'next-auth/jwt'

export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24
const PURPOSE = 'admin-basic-session-v1'

export function isAdminRole(role: unknown): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

export async function createAdminSession(secret: string, audience: string): Promise<string> {
  if (!secret || !audience) throw new Error('Administrator session configuration missing')
  return encode({ secret, maxAge: ADMIN_SESSION_TTL_SECONDS, token: { id: 'admin-basic', role: 'ADMIN', purpose: PURPOSE, aud: audience.toLowerCase() } })
}

export async function verifyAdminSession(value: string, secret: string, audience: string): Promise<boolean> {
  if (!value || !secret || !audience) return false
  try {
    const token = await decode({ token: value, secret })
    return !!token && token.purpose === PURPOSE && token.aud === audience.toLowerCase() && isAdminRole(token.role)
  } catch {
    return false
  }
}

export function matchesAdminCredentials(authorization: string | null, environment: Record<string, string | undefined>): boolean {
  const expectedUser = environment.ADMIN_USER
  const expectedPassword = environment.ADMIN_PASSWORD
  if (!expectedUser || !expectedPassword) return false
  const match = authorization?.match(/^Basic\s+(.+)$/i)
  if (!match) return false
  try {
    const decoded = atob(match[1])
    const separator = decoded.indexOf(':')
    return separator >= 0 && decoded.slice(0, separator) === expectedUser && decoded.slice(separator + 1) === expectedPassword
  } catch {
    return false
  }
}

export function configuredAdminAudience(): string | undefined {
  try {
    return process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).host.toLowerCase() : undefined
  } catch {
    return undefined
  }
}
