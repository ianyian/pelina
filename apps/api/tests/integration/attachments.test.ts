import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createServer as createHttp, type Server } from 'node:http';
import { __setTestPrismaClient } from '../../src/lib/prisma.ts';
import { FIXTURES, mockPrisma, mockState, resetMockState, setAuthSession } from './helpers/mock-prisma.ts';

// A tiny S3-style server, so the real SDK client is exercised end to end.
const objects = new Map<string, Buffer>();
let s3: Server;
// The one attachment row.
let row: Record<string, unknown> | null = null;
let failCreate = false;

__setTestPrismaClient({
  ...mockPrisma,
  pageAttachment: {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      if (failCreate) throw new Error('db down');
      row = data;
      return { id: data.id, originalName: data.originalName };
    },
    findUnique: async () => row,
    delete: async () => { row = null; },
  },
} as never);
const { createServer } = await import('../../src/server.ts');

const ENV = ['AWS_ENDPOINT_URL_S3', 'AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'];
const headers = { cookie: 'ymca_session=fixture-raw-token', 'x-csrf-token': FIXTURES.session.csrfToken };
const url = `/pages/${FIXTURES.page.id}/attachments`;
const payload = { filename: 'a.txt', mimetype: 'text/plain', content: Buffer.from('hello').toString('base64') };

describe('attachments', () => {
  let app: Awaited<ReturnType<typeof createServer>>;
  let endpoint: string;
  before(async () => {
    s3 = createHttp((req, res) => {
      const key = decodeURIComponent((req.url ?? '').split('?')[0]!);
      const chunks: Buffer[] = [];
      req.on('data', (c) => chunks.push(c)).on('end', () => {
        if (req.method === 'PUT') { objects.set(key, Buffer.concat(chunks)); return res.end(); }
        if (req.method === 'DELETE') { objects.delete(key); res.statusCode = 204; return res.end(); }
        const body = objects.get(key);
        if (body) return res.end(body);
        res.statusCode = 404;
        res.end('<Error><Code>NoSuchKey</Code></Error>');
      });
    });
    await new Promise<void>((done) => s3.listen(0, '127.0.0.1', done));
    endpoint = `http://127.0.0.1:${(s3.address() as { port: number }).port}`;
    app = createServer();
    await app.ready();
  });
  after(() => { for (const k of ENV) delete process.env[k]; s3.close(); });
  beforeEach(() => {
    resetMockState(); setAuthSession(); mockState.pageFindUniqueResult = FIXTURES.page;
    objects.clear(); row = null; failCreate = false;
    process.env.AWS_ENDPOINT_URL_S3 = endpoint; process.env.AWS_REGION = 'ap-southeast-1';
    process.env.AWS_ACCESS_KEY_ID = 'test'; process.env.AWS_SECRET_ACCESS_KEY = 'test';
  });

  it('uploads to, serves from and deletes from the bucket', async () => {
    const up = await app.inject({ method: 'POST', url, headers, payload });
    assert.equal(up.statusCode, 201);
    assert.equal(row!.data, null);
    const [key] = [...objects.keys()];
    assert.equal(key, `/attachments/pages/${FIXTURES.page.id}/${row!.id}`);
    const inline = await app.inject({ url: up.json().url });
    assert.equal(inline.body, 'hello');
    const dl = await app.inject({ url: `${url}/${row!.id}/download`, headers });
    assert.equal(dl.body, 'hello');
    const del = await app.inject({ method: 'DELETE', url: `${url}/${row!.id}`, headers });
    assert.equal(del.statusCode, 204);
    assert.equal(objects.size, 0);
  });

  it('removes the file again when the row cannot be saved', async () => {
    failCreate = true;
    const up = await app.inject({ method: 'POST', url, headers, payload });
    assert.equal(up.statusCode, 500);
    assert.equal(objects.size, 0);
  });

  it('answers 404 when the file is gone', async () => {
    const up = await app.inject({ method: 'POST', url, headers, payload });
    objects.clear();
    assert.equal((await app.inject({ url: up.json().url })).statusCode, 404);
    row = { ...row, filePath: '/no/such/file' };
    assert.equal((await app.inject({ url: up.json().url })).statusCode, 404);
  });

  it('keeps files in the database when storage is not configured', async () => {
    delete process.env.AWS_SECRET_ACCESS_KEY;
    const up = await app.inject({ method: 'POST', url, headers, payload });
    assert.equal(up.statusCode, 201);
    assert.equal(objects.size, 0);
    assert.equal((await app.inject({ url: up.json().url })).body, 'hello');
  });

  it('takes a recording and a video, but not a type nobody asked for', async () => {
    const up = await app.inject({ method: 'POST', url, headers, payload: { ...payload, filename: 'a.m4a', mimetype: 'audio/mp4' } });
    assert.equal(up.statusCode, 201);
    assert.equal((await app.inject({ url: up.json().url })).headers['content-type'], 'audio/mp4');
    const film = await app.inject({ method: 'POST', url, headers, payload: { ...payload, filename: 'a.mp4', mimetype: 'video/mp4' } });
    assert.equal(film.statusCode, 201);
    const no = await app.inject({ method: 'POST', url, headers, payload: { ...payload, mimetype: 'text/html' } });
    assert.equal(no.statusCode, 400);
  });
});
