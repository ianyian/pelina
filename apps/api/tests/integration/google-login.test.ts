/** Signing in and signing up with Google. */
import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { __setTestPrismaClient } from '../../src/lib/prisma.ts';
import { mockPrisma, resetMockState } from './helpers/mock-prisma.ts';

process.env['DATABASE_URL'] = 'postgresql://mock:mock@localhost:5432/ymca_test';
process.env['NODE_ENV'] = 'test';
const WEB = 'web-id.apps.googleusercontent.com';
const IOS = 'ios-id.apps.googleusercontent.com';

type User = { id: string; email: string; passwordHash: string; googleSub?: string | null; displayName?: string };
let users: User[] = [];
const table = {
  findUnique: async ({ where }: { where: Partial<User> }) =>
    users.find((u) => Object.entries(where).every(([k, v]) => u[k as keyof User] === v)) ?? null,
  create: async ({ data }: { data: Omit<User, 'id'> }) => {
    const user = { id: `new-user-${users.length}`, ...data };
    users.push(user);
    return user;
  },
  update: async ({ where, data }: { where: { id: string }; data: Partial<User> }) =>
    Object.assign(users.find((u) => u.id === where.id)!, data),
};
const prisma = {
  ...mockPrisma,
  user: table,
  workspace: { create: async () => ({ id: 'ws' }) },
  workspaceMember: { create: async () => ({}) },
  $transaction: async (run: (tx: unknown) => unknown) => run(prisma),
};
__setTestPrismaClient(prisma as never);
const { createServer } = await import('../../src/server.ts');
const { __setTestGoogleKeys } = await import('../../src/lib/google.ts');

describe('Google sign-in', () => {
  let app: ReturnType<typeof createServer>;
  let key: CryptoKey, otherKey: CryptoKey;
  const token = (claims: object = {}, { aud = WEB, iss = 'https://accounts.google.com', exp = '1h', by = key } = {}) =>
    new SignJWT({ email: 'New@Example.com', email_verified: true, name: 'New Person', ...claims })
      .setProtectedHeader({ alg: 'RS256', kid: 'k' })
      .setSubject('google-1').setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime(exp).sign(by);
  const login = (payload: object) => app.inject({ method: 'POST', url: '/auth/google', payload });

  before(async () => {
    const pair = await generateKeyPair('RS256');
    key = pair.privateKey;
    otherKey = (await generateKeyPair('RS256')).privateKey;
    __setTestGoogleKeys(createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k', alg: 'RS256' }] }));
  });
  beforeEach(() => {
    process.env['GOOGLE_WEB_CLIENT_ID'] = WEB;
    process.env['GOOGLE_IOS_CLIENT_ID'] = IOS;
    users = [];
    app = createServer();
  });
  after(() => {
    delete process.env['GOOGLE_WEB_CLIENT_ID'];
    delete process.env['GOOGLE_IOS_CLIENT_ID'];
    resetMockState();
  });

  it('makes an account the first time and opens the same one later', async () => {
    const first = await login({ idToken: await token() });
    assert.equal(first.statusCode, 200);
    assert.equal(first.json().user.email, 'new@example.com');
    assert.ok(first.json().token);
    // The address at Google may change; the person is still the same.
    const second = await login({ idToken: await token({ email: 'moved@example.com' }, { aud: IOS }) });
    assert.equal(second.json().user.id, first.json().user.id);
    assert.equal(users.length, 1);
  });

  it('asks for the password once before joining an existing account', async () => {
    users = [{ id: 'old', email: 'new@example.com', passwordHash: await bcrypt.hash('right-password', 10) }];
    const asked = await login({ idToken: await token() });
    assert.deepEqual(asked.json(), { needsPassword: true, email: 'new@example.com' });
    assert.equal((await login({ idToken: await token(), password: 'wrong-password' })).statusCode, 401);
    assert.equal(users[0]!.googleSub, undefined);
    assert.equal((await login({ idToken: await token(), password: 'right-password' })).json().user.id, 'old');
    assert.equal((await login({ idToken: await token() })).json().user.id, 'old');
    assert.equal(users.length, 1);
  });

  it('refuses tokens that are forged, old, for another app or not checked', async () => {
    for (const bad of [
      token({}, { by: otherKey }),
      token({}, { aud: 'someone-else' }),
      token({}, { iss: 'https://evil.example' }),
      token({}, { exp: '-1h' }),
      token({ email_verified: false }),
      token({ email: undefined }),
      Promise.resolve('not-a-token-but-long-enough'),
    ])
      assert.equal((await login({ idToken: await bad })).statusCode, 400);
    assert.equal(users.length, 0);
  });

  it('is off without client IDs', async () => {
    delete process.env['GOOGLE_WEB_CLIENT_ID'];
    delete process.env['GOOGLE_IOS_CLIENT_ID'];
    assert.deepEqual((await app.inject('/auth/google')).json(), { web: null, ios: null });
    assert.equal((await login({ idToken: await token() })).statusCode, 400);
  });
});
