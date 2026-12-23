import type { FastifyInstance } from 'fastify';
import { randomBytes } from 'node:crypto';
import { prisma } from '../lib/prisma.js';
import { BRAND_ICON_SVG } from '../lib/brand.js';

function jsonToHtml(node: Record<string, unknown>): string {
  if (!node || typeof node !== 'object') return '';
  const type = node.type as string;
  const content = (node.content as Record<string, unknown>[] | undefined) ?? [];

  const inner = () => content.map((c) => jsonToHtml(c)).join('');

  switch (type) {
    case 'doc': return inner();
    case 'paragraph': {
      const html = inner();
      return html ? `<p>${html}</p>` : '<p><br></p>';
    }
    case 'heading': {
      // The content is whatever the client saved, so never print it as is.
      const wanted = Number((node.attrs as Record<string, unknown>)?.level);
      const level = [1, 2, 3, 4, 5, 6].includes(wanted) ? wanted : 1;
      return `<h${level}>${inner()}</h${level}>`;
    }
    case 'bulletList': return `<ul>${inner()}</ul>`;
    case 'orderedList': return `<ol>${inner()}</ol>`;
    case 'listItem': return `<li>${inner()}</li>`;
    case 'taskList': return `<ul class="task-list">${inner()}</ul>`;
    case 'taskItem': {
      const checked = (node.attrs as Record<string, unknown>)?.checked === true;
      return `<li class="task-item${checked ? ' checked' : ''}"><span class="task-check">${checked ? '☑' : '☐'}</span><div>${inner()}</div></li>`;
    }
    case 'callout': {
      const emoji = escapeHtml((node.attrs as Record<string, unknown>)?.emoji as string ?? '💡');
      return `<div class="callout"><span class="callout-emoji">${emoji}</span><div class="callout-body">${inner()}</div></div>`;
    }
    case 'columnList': return `<div class="column-list">${inner()}</div>`;
    case 'column': return `<div class="column">${inner()}</div>`;
    case 'pageRef': {
      // Render as inert text — the referenced page may be private, so no link.
      const attrs = node.attrs as Record<string, unknown> | undefined;
      const icon = escapeHtml((attrs?.icon as string) || '📄');
      const title = escapeHtml((attrs?.title as string) || 'Untitled');
      return `<span class="page-ref">${icon} <u>${title}</u></span>`;
    }
    case 'blockquote': return `<blockquote>${inner()}</blockquote>`;
    case 'codeBlock': return `<pre><code>${inner()}</code></pre>`;
    case 'horizontalRule': return `<hr>`;
    case 'hardBreak': return `<br>`;
    case 'text': {
      let text = escapeHtml(node.text as string ?? '');
      const marks = (node.marks as Record<string, unknown>[] | undefined) ?? [];
      for (const mark of marks) {
        switch ((mark as Record<string, unknown>).type) {
          case 'bold': text = `<strong>${text}</strong>`; break;
          case 'italic': text = `<em>${text}</em>`; break;
          case 'code': text = `<code>${text}</code>`; break;
          case 'strike': text = `<s>${text}</s>`; break;
          case 'underline': text = `<u>${text}</u>`; break;
          case 'highlight': text = `<mark>${text}</mark>`; break;
          case 'link': {
            const href = sanitizeUrl(((mark as Record<string, unknown>).attrs as Record<string, unknown>)?.href as string ?? '#');
            text = `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
            break;
          }
        }
      }
      return text;
    }
    case 'image': {
      const src = escapeHtml((node.attrs as Record<string, unknown>)?.src as string ?? '');
      const alt = escapeHtml((node.attrs as Record<string, unknown>)?.alt as string ?? '');
      return src ? `<img src="${src}" alt="${alt}" style="max-width:100%;border-radius:6px;margin:8px 0;">` : '';
    }
    default: return inner();
  }
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

/**
 * Only allow safe URL schemes in published HTML. Blocks javascript:, data:,
 * vbscript:, etc. which would otherwise execute in a viewer's browser.
 * Returns an escaped, safe href (falls back to '#').
 */
function sanitizeUrl(raw: string): string {
  const url = (raw ?? '').trim();
  // Allow relative URLs and anchors.
  if (url.startsWith('/') || url.startsWith('#')) return escapeHtml(url);
  if (/^(https?:|mailto:|tel:)/i.test(url)) return escapeHtml(url);
  return '#';
}

type PublicAttachment = { id: string; originalName: string; size: number };

function renderPublicPage(title: string, icon: string | null, tags: string[], bodyHtml: string, publishedAt: Date | null, publishTheme: string, webOrigin: string, attachments: PublicAttachment[], nonce: string): string {
  const displayTitle = escapeHtml(title || 'Untitled');
  const iconHtml = icon ? `<span class="page-icon">${escapeHtml(icon)}</span>` : '';
  const dateStr = publishedAt
    ? new Date(publishedAt).toLocaleString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      })
    : '';

  // Theme-specific CSS variable overrides
  const themeOverrides: Record<string, string> = {
    dark: `
      --text: #e8e8e5; --muted: #6f6f6c; --border: #2f2f2f;
      --bg: #191919; --code-bg: rgba(255,255,255,0.07); --pre-bg: #252525;
      --accent: #5b8def; --topbar-bg: rgba(25,25,25,0.92);`,
    muji: `
      --text: #4a4035; --muted: #9b9080; --border: #e0d8cc;
      --bg: #f5f0e8; --code-bg: rgba(139,117,85,0.10); --pre-bg: #ede8de;
      --accent: #8b6f47; --topbar-bg: rgba(245,240,232,0.92);`,
    vscode: `
      --text: #d4d4d4; --muted: #6a737d; --border: #3e3e42;
      --bg: #1e1e1e; --code-bg: rgba(255,255,255,0.06); --pre-bg: #252526;
      --accent: #569cd6; --topbar-bg: rgba(30,30,30,0.95);`,
    light: ``,
  };
  const themeVars = themeOverrides[publishTheme] ?? '';

  // Build colored tag badges using a simple hash
  function tagColor(tag: string): { bg: string; fg: string } {
    const palette = [
      { bg: 'rgba(35,131,226,0.15)',  fg: '#2383e2' },
      { bg: 'rgba(66,166,96,0.18)',   fg: '#2d8a2d' },
      { bg: 'rgba(200,117,51,0.18)',  fg: '#b85c00' },
      { bg: 'rgba(127,63,191,0.18)',  fg: '#7030a0' },
      { bg: 'rgba(208,48,48,0.15)',   fg: '#c02020' },
      { bg: 'rgba(19,152,127,0.18)',  fg: '#0d7a63' },
      { bg: 'rgba(183,59,126,0.15)',  fg: '#a0306a' },
      { bg: 'rgba(120,120,120,0.12)', fg: '#5a5a5a' },
    ];
    let h = 0;
    for (let i = 0; i < tag.length; i++) h = tag.charCodeAt(i) + ((h << 5) - h);
    const p = palette[Math.abs(h) % palette.length]!;
    return p;
  }
  const tagsHtml = tags.length > 0
    ? `<div class="page-tags">${tags.map((t) => {
        const { bg, fg } = tagColor(t);
        return `<span class="page-tag" style="background:${bg};color:${fg}">${escapeHtml(t)}</span>`;
      }).join('')}</div>`
    : '';

  const attachmentsHtml = attachments.length > 0
    ? `<section class="page-attachments">
        <h2 class="attachments-title">Attachments</h2>
        <ul class="attachments-list">
          ${attachments.map((a) => `
          <li class="attachment-row">
            <a href="/attachments/${a.id}/inline" class="attachment-link" download="${escapeHtml(a.originalName)}">
              <span class="attachment-icon">📎</span>
              <span class="attachment-name">${escapeHtml(a.originalName)}</span>
              <span class="attachment-size">${formatBytes(a.size)}</span>
              <span class="attachment-download">Download</span>
            </a>
          </li>`).join('')}
        </ul>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${displayTitle}</title>
  <meta name="description" content="A shared page from Pelina workspace">
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    :root {
      --text: #37352f;
      --muted: #9b9a97;
      --border: #e9e9e7;
      --bg: #ffffff;
      --code-bg: rgba(135,131,120,0.15);
      --pre-bg: #f7f6f3;
      --accent: #2383e2;
      --topbar-bg: rgba(255,255,255,0.9);
      --font: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      --font-mono: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
      ${themeVars}
    }

    html { font-size: 16px; -webkit-font-smoothing: antialiased; }

    body {
      margin: 0;
      padding: 0;
      font-family: var(--font);
      color: var(--text);
      background: var(--bg);
      line-height: 1.65;
    }

    /* Top bar */
    .topbar {
      position: fixed;
      top: 0; left: 0; right: 0;
      height: 45px;
      background: var(--topbar-bg);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      z-index: 100;
    }

    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: var(--text);
    }

    .topbar-logo { width: 26px; height: 26px; }
    .topbar-logo svg { width: 100%; height: 100%; display: block; }

    .topbar-name { font-size: 14px; font-weight: 600; }
    .topbar-badge {
      font-size: 11px;
      color: var(--accent);
      background: rgba(35,131,226,0.10);
      border: 1px solid var(--accent);
      border-radius: 4px;
      padding: 2px 8px;
    }

    /* Page layout */
    .page-wrapper { padding-top: 80px; padding-bottom: 120px; }
    .page-inner { max-width: 720px; margin: 0 auto; padding: 0 64px; }
    @media (max-width: 768px) { .page-inner { padding: 0 24px; } }

    /* Page header */
    .page-icon { display: block; font-size: 60px; line-height: 1; margin-bottom: 16px; }

    .page-title {
      font-size: 40px; font-weight: 700; color: var(--text);
      line-height: 1.2; margin: 0 0 12px; letter-spacing: -0.5px;
    }

    /* Tags */
    .page-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
    .page-tag {
      display: inline-flex; align-items: center;
      font-size: 11px; font-weight: 500;
      padding: 2px 10px; border-radius: 999px;
      white-space: nowrap;
    }

    .page-meta {
      font-size: 13px; color: var(--muted); margin-bottom: 40px;
      padding-bottom: 24px; border-bottom: 1px solid var(--border);
    }

    /* Content */
    .page-content { font-size: 16px; color: var(--text); }
    .page-content > * + * { margin-top: 4px; }
    .page-content p { margin: 0; padding: 3px 2px; min-height: 1em; }
    .page-content h1 { font-size: 1.875rem; font-weight: 700; margin: 1.4em 0 2px; line-height: 1.3; }
    .page-content h2 { font-size: 1.5rem;   font-weight: 600; margin: 1.2em 0 2px; line-height: 1.3; }
    .page-content h3 { font-size: 1.25rem;  font-weight: 600; margin: 1em 0 2px; }
    .page-content strong { font-weight: 600; }
    .page-content em { font-style: italic; }
    .page-content s { text-decoration: line-through; color: var(--muted); }
    .page-content u { text-decoration: underline; }
    .page-content a { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }
    .page-content a:hover { opacity: 0.75; }
    .page-content code { font-family: var(--font-mono); font-size: 85%; background: var(--code-bg); color: #eb5757; border-radius: 3px; padding: 0.2em 0.4em; }
    .page-content pre { background: var(--pre-bg); border-radius: 6px; padding: 16px 20px; overflow-x: auto; margin: 8px 0; border: 1px solid var(--border); }
    .page-content pre code { background: none; color: var(--text); padding: 0; font-size: 14px; }
    .page-content blockquote { border-left: 3px solid var(--border); padding-left: 16px; margin: 4px 0; color: var(--muted); }
    .page-content ul, .page-content ol { padding-left: 24px; margin: 4px 0; }
    .page-content li { margin: 2px 0; }
    .page-content hr { border: none; border-top: 1px solid var(--border); margin: 16px 0; }
    .page-content mark { background: rgba(255,212,0,0.35); border-radius: 2px; padding: 0 1px; }
    .page-content ul.task-list { list-style: none; padding-left: 2px; }
    .page-content ul.task-list .task-item { display: flex; align-items: flex-start; gap: 8px; }
    .page-content ul.task-list .task-item .task-check { font-size: 15px; line-height: 1.5; }
    .page-content ul.task-list .task-item.checked > div { color: var(--muted); text-decoration: line-through; }
    .page-content .callout { display: flex; gap: 10px; padding: 12px 14px; margin: 8px 0; border-radius: 6px; background: var(--code-bg); border: 1px solid var(--border); }
    .page-content .callout-emoji { font-size: 18px; line-height: 1.5; }
    .page-content .callout-body { flex: 1; min-width: 0; }
    .page-content .callout-body > *:first-child { margin-top: 0; }
    .page-content .callout-body > *:last-child { margin-bottom: 0; }
    .page-content .column-list { display: flex; gap: 24px; margin: 4px 0; }
    .page-content .column { flex: 1 1 0; min-width: 0; }
    .page-content .column > *:first-child { margin-top: 0; }
    @media (max-width: 640px) { .page-content .column-list { flex-direction: column; gap: 8px; } }
    .page-content .page-ref { white-space: nowrap; }
    .page-content .page-ref u { text-decoration-color: var(--border); font-weight: 500; }

    /* Attachments */
    .page-attachments { margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border); }
    .attachments-title { font-size: 13px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.03em; margin: 0 0 10px; }
    .attachments-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
    .attachment-row { margin: 0; }
    .attachment-link {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border);
      text-decoration: none; color: var(--text); transition: background 0.1s ease;
    }
    .attachment-link:hover { background: var(--code-bg); }
    .attachment-icon { font-size: 15px; line-height: 1; flex-shrink: 0; }
    .attachment-name { flex: 1; min-width: 0; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .attachment-size { font-size: 12px; color: var(--muted); flex-shrink: 0; }
    .attachment-download { font-size: 12px; font-weight: 500; color: var(--accent); flex-shrink: 0; }

    /* Fish shoal — same critters as the app's top bar, swimming over the
       published page's header. Purely decorative: no pointer events. */
    .fish-field {
      position: fixed;
      top: 0; left: 0; right: 0;
      height: 88px;
      overflow: hidden;
      pointer-events: none;
      z-index: 101;
    }
    .fish-unit { position: absolute; top: 0; left: 0; will-change: transform; }

    /* Footer */
    .page-footer {
      max-width: 720px; margin: 60px auto 0;
      padding: 24px 64px 0; border-top: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: var(--muted);
    }
    @media (max-width: 768px) { .page-footer { padding: 24px 24px 0; } .page-title { font-size: 28px; } }
  </style>
</head>
<body>

  <nav class="topbar">
    <a href="${webOrigin}" class="topbar-brand">
      <div class="topbar-logo">${BRAND_ICON_SVG}</div>
      <span class="topbar-name">Pelina</span>
    </a>
    <span class="topbar-badge">Published page</span>
  </nav>

  <div class="page-wrapper">
    <div class="page-inner">
      <header>
        ${iconHtml}
        <h1 class="page-title">${displayTitle}</h1>
        ${tagsHtml}
        ${dateStr ? `<p class="page-meta">Published ${dateStr}</p>` : ''}
      </header>

      <article class="page-content">
        ${bodyHtml || '<p style="color:#9b9a97">This page has no content yet.</p>'}
      </article>

      ${attachmentsHtml}
    </div>

    <footer class="page-footer">
      <span>Created with Pelina Workspace</span>
      <span>${dateStr}</span>
    </footer>
  </div>

  <div class="fish-field" id="fish-field" aria-hidden="true"></div>

  <script nonce="${nonce}">
  // Fish bait-ball — a standalone port of the app's "many" (14+) fish shoal:
  // mixed sizes, one shared heading, slight per-fish pace variance, turning as
  // a group at the walls. Mobile gets a single fish (performance), and the
  // whole thing is skipped for viewers who prefer reduced motion.
  (function () {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var field = document.getElementById('fish-field');
    if (!field) return;

    var SIZES = matchMedia('(max-width: 767px)').matches
      ? [3]
      : [2, 1.75, 1.75, 1.5, 1.5, 1.5, 1.5, 1.25, 1.25, 1.25, 1.25, 1.25,
         1, 1, 1, 1, 1, 1, 1, 1, 0.75, 0.75, 0.75, 0.75];

    function sprite(w, h) {
      return '<svg viewBox="0 0 26 16" width="' + w + '" height="' + h + '">' +
        '<path d="M18 6.5 L26 8 L18 9.5 z" fill="#7cc0f5"/>' +
        '<path d="M4 8 L0 3.5 L1.6 8 L0 12.5 z" fill="#1f6fb0"/>' +
        '<ellipse cx="11" cy="8" rx="8" ry="4.2" fill="#2b8fe0"/>' +
        '<ellipse cx="11" cy="9.4" rx="5.5" ry="2" fill="#bfe0ff"/>' +
        '<path d="M9 4 L12 1.2 L14.5 4 z" fill="#1f6fb0"/>' +
        '<path d="M11 11 L9 15 L13.5 11.5 z" fill="#1a5f98"/>' +
        '<circle cx="15" cy="7" r="1.4" fill="#fff"/>' +
        '<circle cx="15.2" cy="7" r="0.85" fill="#08283f"/>' +
        '</svg>';
    }

    var W = field.clientWidth || 400;
    var H = field.clientHeight || 88;
    var school = {
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: 34 + Math.random() * 30,
      ax: W * (0.2 + Math.random() * 0.6),
      ay: H * (0.15 + Math.random() * 0.5),
    };

    var fish = SIZES.map(function (s) {
      var w = s * 22 * 1.1;
      var h = (w * 16) / 26;
      var el = document.createElement('div');
      el.className = 'fish-unit';
      el.innerHTML = sprite(w, h);
      field.appendChild(el);
      var ay = Math.max(0, Math.min(H - h, school.ay + (Math.random() - 0.5) * 40));
      return {
        el: el, w: w, h: h,
        x: Math.max(0, Math.min(W - w, school.ax + (Math.random() - 0.5) * 120)),
        y: ay, ay: ay,
        sp: school.speed * (0.85 + Math.random() * 0.3),
        burst: 0,
        nextAct: performance.now() + 1800 + Math.random() * 4500,
      };
    });

    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      W = field.clientWidth || W;
      H = field.clientHeight || H;

      // the school turns as one when its leading edge reaches a wall
      var minX = Infinity, maxR = -Infinity;
      for (var i = 0; i < fish.length; i++) {
        var c = fish[i];
        if (c.x < minX) minX = c.x;
        if (c.x + c.w > maxR) maxR = c.x + c.w;
      }
      if (school.dir === 1 && maxR >= W - 1) school.dir = -1;
      else if (school.dir === -1 && minX <= 1) school.dir = 1;

      for (var j = 0; j < fish.length; j++) {
        var f = fish[j];
        if (now >= f.nextAct) {
          f.nextAct = now + 2600 + Math.random() * 5200;
          f.burst = 40 + Math.random() * 60; // a quick dart forward
        }
        f.burst *= 0.9;
        if (f.burst < 2) f.burst = 0;
        var vx = school.dir * (f.sp + f.burst) * 0.55;
        var vy = (f.ay - f.y) * 3; // hug the school's row
        f.x += vx * dt;
        f.y += vy * dt;
        if (f.x < 0) f.x = 0;
        if (f.x > W - f.w) f.x = W - f.w;
        if (f.y < 0) f.y = 0;
        if (f.y > H - f.h) f.y = H - f.h;
        f.el.style.transform =
          'translate(' + f.x.toFixed(1) + 'px,' + f.y.toFixed(1) + 'px) scaleX(' + school.dir + ')';
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
  </script>

</body>
</html>`;
}

export async function registerPublicPageRoutes(app: FastifyInstance) {
  app.get(
    '/public/:shareToken',
    {
      schema: {
        params: {
          type: 'object',
          properties: { shareToken: { type: 'string' } },
          required: ['shareToken'],
        },
      },
    },
    async (request, reply) => {
      const { shareToken } = request.params as { shareToken: string };

      // Web UI origin for "Back to Pelina" links (set APP_URL in production).
      const webOrigin = process.env.APP_URL ?? 'http://localhost:5173';

      const page = await prisma.page.findUnique({
        where: { publishToken: shareToken },
        select: {
          id: true,
          title: true,
          icon: true,
          tags: true,
          content: true,
          version: true,
          publishedAt: true,
          publishTheme: true,
          isPublished: true,
          deletedAt: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // A page in the trash is not public, even when it was published before.
      if (!page || !page.isPublished || page.deletedAt) {
        return reply
          .status(404)
          .header('content-type', 'text/html; charset=utf-8')
          .send(`<!DOCTYPE html><html><head><title>Page not found</title>
            <style>body{font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f7f6f3;}
            .box{text-align:center;color:#37352f;} h1{font-size:2rem;margin-bottom:8px;} p{color:#9b9a97;}</style>
            </head><body><div class="box"><h1>404</h1><p>This page is not published or does not exist.</p>
            <a href="${webOrigin}" style="color:#2383e2;font-size:14px;margin-top:16px;display:inline-block;">Back to Pelina</a>
            </div></body></html>`);
      }

      const attachments = await prisma.pageAttachment.findMany({
        where: { pageId: page.id },
        orderBy: { createdAt: 'asc' },
        select: { id: true, originalName: true, size: true },
      });

      const nonce = randomBytes(16).toString('base64');
      const bodyHtml = jsonToHtml(page.content as Record<string, unknown>);
      const html = renderPublicPage(page.title, page.icon, page.tags, bodyHtml, page.publishedAt, page.publishTheme, webOrigin, attachments, nonce);

      return reply
        .status(200)
        .header('content-type', 'text/html; charset=utf-8')
        .header(
          'content-security-policy',
          `default-src 'none'; img-src 'self' https: http: data:; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
        )
        .header('x-content-type-options', 'nosniff')
        .send(html);
    },
  );
}

