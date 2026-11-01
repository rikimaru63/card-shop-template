import assert from 'node:assert/strict'
import { encode } from 'next-auth/jwt'
import { createAdminSession, isAdminRole, matchesAdminCredentials, verifyAdminSession } from '../src/lib/admin-session'

async function main(): Promise<void> {
  const secret = 'isolated-test-secret-not-valid-in-production-123456'
  const host = 'isolated.example.test'
  const cookie = await createAdminSession(secret, host)
  assert.equal(await verifyAdminSession(cookie, secret, host), true)
  assert.equal(await verifyAdminSession('authenticated', secret, host), false)
  const altered = cookie.split('.')
  altered[4] = (altered[4][0] === 'A' ? 'B' : 'A') + altered[4].slice(1)
  assert.equal(await verifyAdminSession(altered.join('.'), secret, host), false)
  assert.equal(await verifyAdminSession(cookie, secret + 'wrong', host), false)
  assert.equal(await verifyAdminSession(cookie, secret, 'other.example.test'), false)
  const customer = await encode({ secret, token: { id: 'isolated-user', role: 'USER', purpose: 'admin-basic-session-v1', aud: host } })
  assert.equal(await verifyAdminSession(customer, secret, host), false)
  const expired = await encode({ secret, maxAge: -60, token: { id: 'admin-basic', role: 'ADMIN', purpose: 'admin-basic-session-v1', aud: host } })
  assert.equal(await verifyAdminSession(expired, secret, host), false)
  const env = { ADMIN_USER: 'configured', ADMIN_PASSWORD: 'with:colon' }
  const basic = 'Basic ' + btoa('configured:with:colon')
  assert.equal(matchesAdminCredentials(basic, env), true)
  assert.equal(matchesAdminCredentials('Bearer ' + btoa('configured:with:colon'), env), false)
  assert.equal(matchesAdminCredentials('Basic ' + btoa('configured:wrong'), env), false)
  assert.equal(matchesAdminCredentials('Basic ' + btoa('admin:password'), {}), false)
  assert.equal(isAdminRole('ADMIN') && isAdminRole('SUPER_ADMIN') && !isAdminRole('USER'), true)
  console.log(JSON.stringify({ securityChecks: 12, ok: true }))
}
main().catch(error => { console.log(JSON.stringify({ failed: true, errorClass: error.name })); process.exitCode = 1 })
