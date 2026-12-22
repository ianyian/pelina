import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.DATABASE_URL ??= 'postgresql://unused';
process.env.SMTP_HOST = '';
const { sendPasswordResetEmail } = await import('../../src/lib/mailer.ts');

const original = process.env.NODE_ENV;
const send = () =>
  sendPasswordResetEmail({
    to: 'a@example.com',
    resetUrl: 'http://localhost/?token=secret',
    appUrl: 'http://localhost',
  });

describe('sendPasswordResetEmail without SMTP', () => {
  afterEach(() => {
    if (original === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = original;
  });

  it('never returns the reset link in production', async () => {
    process.env.NODE_ENV = 'production';
    assert.deepEqual(await send(), { sent: false });
  });

  it('never returns the reset link when NODE_ENV is unset', async () => {
    delete process.env.NODE_ENV;
    assert.deepEqual(await send(), { sent: false });
  });

  it('returns the link in explicit development mode', async () => {
    process.env.NODE_ENV = 'development';
    assert.match((await send()).devLink ?? '', /token=secret/);
  });
});
