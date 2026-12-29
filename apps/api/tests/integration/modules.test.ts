import { describe, it, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { __setTestPrismaClient } from '../../src/lib/prisma.ts';
import { mockPrisma, resetMockState, setAuthSession, FIXTURES } from './helpers/mock-prisma.ts';

type Row = { userId: string; id: string; kind: string; opensFirst?: boolean };
let rows: Row[] = [];
let count = 0;
const userModule = {
  findMany: async () => rows,
  createMany: async ({ data }: { data: Row[] }) => { rows.push(...data); },
  aggregate: async () => ({ _count: count, _max: { position: 0 } }),
  upsert: async ({ create }: { create: Row }) => create,
  deleteMany: async ({ where }: { where: { id: string; kind: { not: string } } }) => {
    rows = rows.filter((r) => r.id !== where.id || r.kind === where.kind.not);
  },
};
__setTestPrismaClient({ ...mockPrisma, userModule } as never);
const { createServer } = await import('../../src/server.ts');

const headers = { cookie: 'ymca_session=fixture-raw-token', 'x-csrf-token': FIXTURES.session.csrfToken };
const board = { kind: 'website', name: 'CNN', config: { url: 'www.cnn.com' }, color: 1 };

describe('/me/modules', () => {
  let app: Awaited<ReturnType<typeof createServer>>;
  before(async () => {
    app = createServer();
    await app.ready();
  });
  afterEach(() => {
    resetMockState();
    rows = [];
    count = 0;
  });
  const put = (id: string, payload: object) => app.inject({ method: 'PUT', url: `/me/modules/${id}`, headers, payload });

  it('needs a signed-in person', async () => {
    for (const method of ['GET', 'PUT'] as const) {
      const payload = method === 'PUT' ? { order: [], opensFirst: 'docs' } : undefined;
      assert.equal((await app.inject({ method, url: '/me/modules', payload })).statusCode, 401);
    }
  });

  it('gives everyone the documents, opening first', async () => {
    setAuthSession();
    const res = await app.inject({ method: 'GET', url: '/me/modules', headers });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json().modules.map((m: Row) => [m.id, m.kind, m.opensFirst]), [['docs', 'docs', true]]);
  });

  it('saves a board, and refuses unknown kinds, bad ids and too many', async () => {
    setAuthSession();
    assert.equal((await put('b-1', board)).statusCode, 200);
    assert.equal((await put('docs', board)).statusCode, 400);
    assert.equal((await put('a%20b', board)).statusCode, 400);
    assert.equal((await put('b-1', { ...board, kind: 'docs' })).statusCode, 400);
    count = 100;
    assert.equal((await put('b-1', board)).statusCode, 400);
  });

  it('never removes the documents', async () => {
    setAuthSession();
    rows = [{ userId: 'x', id: 'docs', kind: 'docs' }, { userId: 'x', id: 'b-1', kind: 'website' }];
    for (const id of ['docs', 'b-1']) await app.inject({ method: 'DELETE', url: `/me/modules/${id}`, headers });
    assert.deepEqual(rows.map((r) => r.id), ['docs']);
  });
});
