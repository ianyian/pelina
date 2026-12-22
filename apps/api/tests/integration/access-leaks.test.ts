import { afterEach, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { __setTestPrismaClient } from '../../src/lib/prisma.ts';
import {
  FIXTURES,
  mockPrisma,
  mockState,
  resetMockState,
  setAuthSession,
} from './helpers/mock-prisma.ts';

__setTestPrismaClient(mockPrisma as never);
const { createServer } = await import('../../src/server.ts');

const WS = FIXTURES.workspace.id;
const headers = { cookie: 'ymca_session=fixture-raw-token' };
const deny = {
  userId: FIXTURES.user.id,
  workspaceRole: null,
  pageRole: 'Viewer',
  isExplicitDeny: true,
};
const secret = {
  ...FIXTURES.page,
  id: 'secret-id',
  title: 'Secret salary',
  contentText: 'salary',
  creatorId: 'someone-else',
  permissions: [deny],
};
const open = { ...secret, id: 'open-id', title: 'Open salary', permissions: [] };

describe('pages a member may not open', () => {
  let app: Awaited<ReturnType<typeof createServer>>;
  before(async () => {
    app = createServer();
    await app.ready();
  });
  afterEach(() => resetMockState());

  for (const url of [
    `/search?q=salary&workspaceId=${WS}&content=1`,
    `/workspaces/${WS}/pages/tree`,
    `/workspaces/${WS}/trash`,
  ]) {
    it(`are hidden from ${url.split('?')[0]}`, async () => {
      setAuthSession();
      mockState.workspaceAccessResult = { id: 'm', role: 'WorkspaceMember' };
      mockState.pageFindManyResult = [secret, open] as never;
      const res = await app.inject({ url, headers });
      assert.equal(res.statusCode, 200);
      assert.doesNotMatch(res.body, /Secret/);
      assert.match(res.body, /Open salary/);
      assert.doesNotMatch(res.body, /isExplicitDeny|creatorId/);
    });
  }

  it('escapes the icon and sends a CSP on public pages', async () => {
    mockState.pagePublishTokenResult = {
      ...FIXTURES.publishedPage,
      icon: '<svg onload=alert(1)>',
    } as never;
    const res = await app.inject({ url: '/public/x' });
    assert.doesNotMatch(res.body, /<svg onload/);
    const csp = String(res.headers['content-security-policy']);
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    assert.ok(nonce && res.body.includes(`<script nonce="${nonce}">`));
  });

  it('refuses to move a page inside its own subpage', async () => {
    setAuthSession();
    const id = FIXTURES.page.id;
    const child = '99999999-9999-4999-8999-999999999999';
    // The mock returns this row for every lookup: a child whose parent is `id`.
    mockState.pageFindUniqueResult = { ...FIXTURES.page, parentPageId: id } as never;
    const res = await app.inject({
      method: 'POST',
      url: `/pages/${id}/move`,
      headers: { ...headers, 'x-csrf-token': FIXTURES.session.csrfToken },
      payload: { parentPageId: child },
    });
    assert.equal(res.statusCode, 400);
    assert.match(res.body, /CIRCULAR_REFERENCE/);
  });
});
