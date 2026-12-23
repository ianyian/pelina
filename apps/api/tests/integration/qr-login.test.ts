/** Signing in to the website by scanning a code with the phone app. */
import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { __setTestPrismaClient } from '../../src/lib/prisma.ts';
import { FIXTURES, mockPrisma, mockState, resetMockState, setAuthSession } from './helpers/mock-prisma.ts';

process.env['DATABASE_URL'] = 'postgresql://mock:mock@localhost:5432/ymca_test';
process.env['NODE_ENV'] = 'test';
process.env['SESSION_TTL_DAYS'] = '30';

__setTestPrismaClient(mockPrisma as never);
const { createServer } = await import('../../src/server.ts');
const { describeDevice, QrLogins, QR_TTL_MS } = await import('../../src/domain/qr-login.ts');

const phone = { authorization: 'Bearer fixture-raw-token' };
const chrome =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('QR sign-in', () => {
  let app: ReturnType<typeof createServer>;
  const post = (url: string, payload?: object, headers = {}) =>
    app.inject({ method: 'POST', url, payload, headers });
  const open = async () =>
    (await post('/auth/qr', undefined, { 'user-agent': chrome })).json<{ code: string; secret: string }>();
  const claim = async (secret: string) =>
    (await post('/auth/qr/claim', { secret })).json<{ status: string; token?: string; user?: { id: string } }>();

  beforeEach(() => {
    app = createServer();
    setAuthSession();
    mockState.userFindUniqueResult = FIXTURES.user as never;
  });
  afterEach(() => resetMockState());

  it('signs the browser in once after a yes on the phone', async () => {
    const { code, secret } = await open();
    assert.equal((await claim(secret)).status, 'waiting');
    const scan = await post('/auth/qr/scan', { code }, phone);
    assert.deepEqual(scan.json(), { device: { browser: 'Chrome', os: 'Mac' } });
    assert.equal((await claim(secret)).status, 'scanned');
    assert.equal((await post('/auth/qr/answer', { code, approve: true }, phone)).statusCode, 204);
    const done = await claim(secret);
    assert.equal(done.status, 'approved');
    assert.equal(done.user?.id, FIXTURES.user.id);
    assert.ok(done.token);
    assert.equal((await claim(secret)).status, 'expired');
    assert.equal((await post('/auth/qr/scan', { code }, phone)).statusCode, 410);
  });

  it('tells the browser about a no', async () => {
    const { code, secret } = await open();
    await post('/auth/qr/scan', { code }, phone);
    await post('/auth/qr/answer', { code, approve: false }, phone);
    assert.equal((await claim(secret)).status, 'declined');
    assert.equal((await post('/auth/qr/answer', { code, approve: true }, phone)).statusCode, 410);
  });

  it('needs a signed-in phone, and a scan before the answer', async () => {
    const { code, secret } = await open();
    assert.equal((await post('/auth/qr/answer', { code, approve: true }, phone)).statusCode, 410);
    resetMockState();
    assert.equal((await post('/auth/qr/scan', { code })).statusCode, 401);
    assert.equal((await post('/auth/qr/answer', { code, approve: true })).statusCode, 401);
    assert.equal((await claim(secret)).status, 'waiting');
  });

  it('never accepts the visible code in place of the secret', async () => {
    const { code } = await open();
    await post('/auth/qr/scan', { code }, phone);
    await post('/auth/qr/answer', { code, approve: true }, phone);
    assert.equal((await claim(code)).status, 'expired');
  });
});

describe('QrLogins', () => {
  it('expires, and lets only the first account answer', () => {
    let now = 0;
    const logins = new QrLogins(() => now);
    const a = logins.open(describeDevice())!;
    assert.ok(logins.scan(a.code, 'first'));
    assert.equal(logins.scan(a.code, 'second'), null);
    assert.equal(logins.answer(a.code, 'second', true), false);
    assert.equal(logins.answer(a.code, 'first', true), true);
    now = QR_TTL_MS;
    assert.deepEqual(logins.claim(a.secret), { status: 'expired' });
  });

  it('names devices from fixed words only', () => {
    assert.deepEqual(describeDevice('<b>evil</b>'), { browser: '', os: '' });
    assert.deepEqual(describeDevice('Mozilla/5.0 (Windows NT 10.0) Chrome/1 Safari/1 Edg/1'), { browser: 'Edge', os: 'Windows' });
  });
});
