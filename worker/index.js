const GITHUB_RAW = 'https://raw.githubusercontent.com/N1N4U/n1n4u/main';
const README_URL = `${GITHUB_RAW}/README.md`;
const CV_URL = `${GITHUB_RAW}/cv/majesh_kumar_cv.pdf`;
const CACHE_TTL = 300; // 5 minutes edge cache

function rewriteRelativeAssets(html) {
  return html
    .replace(/(srcset|src)="(assets\/[^"]+)"/g, `$1="${GITHUB_RAW}/$2"`)
    .replace(/(href)="(cv\/[^"]+)"/g, `$1="/cv"`);
}

function pageHtml(readmeBody) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>N1N4U — Majesh Kumar (Nandu)</title>
  <meta name="description" content="GitHub profile &amp; CV for Nandu (N1N4U)" />
  <style>
    :root {
      color-scheme: dark light;
      --bg: #0d1117;
      --card: #161b22;
      --border: #30363d;
      --text: #e6edf3;
      --muted: #8b949e;
      --accent: #39d353;
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg: #ffffff;
        --card: #f6f8fa;
        --border: #d0d7de;
        --text: #1f2328;
        --muted: #57606a;
        --accent: #1a7f37;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px 16px 48px;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
    }
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      padding: 10px 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--card);
    }
    .brand {
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-weight: 700;
      font-size: 14px;
      color: var(--text);
      text-decoration: none;
    }
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn {
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 12px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      text-decoration: none;
    }
    .btn.primary {
      border-color: var(--accent);
      color: var(--accent);
    }
    img { max-width: 100%; height: auto; }
    .cv-section {
      margin-top: 28px;
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
      background: var(--card);
    }
    .cv-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 12px;
      font-weight: 700;
      color: var(--accent);
    }
    .cv-frame {
      width: 100%;
      height: 820px;
      border: 0;
      display: block;
      background: #1f2328;
    }
    @media (max-width: 640px) {
      .cv-frame { height: 520px; }
      .topbar { flex-direction: column; align-items: flex-start; }
    }
  </style>
</head>
<body>
  <div class="container">
    <nav class="topbar">
      <a class="brand" href="/">n1n4u.in</a>
      <div class="actions">
        <a class="btn primary" href="#cv">View CV</a>
        <a class="btn" href="/cv" target="_blank" rel="noopener">Open PDF</a>
        <a class="btn" href="/cv?download=1">Download CV</a>
        <a class="btn" href="https://github.com/N1N4U" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    <main>${readmeBody}</main>
    <section id="cv" class="cv-section">
      <div class="cv-header">
        <span>&gt; CV / RESUME</span>
        <a class="btn" href="/cv" target="_blank" rel="noopener">Open Fullscreen ↗</a>
      </div>
      <iframe class="cv-frame" src="/cv" title="Majesh Kumar CV"></iframe>
    </section>
  </div>
</body>
</html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cache = caches.default;
    const cacheKey = new Request(url.toString(), request);

    const cached = await cache.match(cacheKey);
    if (cached) return cached;

    if (url.pathname === '/cv' || url.pathname === '/cv.pdf') {
      const pdfRes = await fetch(CV_URL, {
        cf: { cacheTtl: CACHE_TTL, cacheEverything: true },
      });
      if (!pdfRes.ok) {
        return new Response('CV not found', { status: 404 });
      }
      const isDownload = url.searchParams.get('download') === '1';
      const res = new Response(pdfRes.body, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `${isDownload ? 'attachment' : 'inline'}; filename="majesh_kumar_cv.pdf"`,
          'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}`,
        },
      });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
      return res;
    }

    const readmeRes = await fetch(README_URL, {
      cf: { cacheTtl: CACHE_TTL, cacheEverything: true },
    });
    if (!readmeRes.ok) {
      return new Response('Failed to load README', { status: 502 });
    }
    const rawReadme = await readmeRes.text();
    const html = pageHtml(rewriteRelativeAssets(rawReadme));

    const res = new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}`,
      },
    });
    ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  },
};
