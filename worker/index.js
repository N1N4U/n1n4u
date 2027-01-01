const GITHUB_RAW = 'https://raw.githubusercontent.com/N1N4U/n1n4u/main';
const README_URL = `${GITHUB_RAW}/README.md`;
const CV_URL = `${GITHUB_RAW}/cv/majesh_kumar_cv.pdf`;
const CACHE_TTL = 300; // 5 minutes edge cache

function rewriteRelativeAssets(html) {
  return html
    .replace(/(srcset|src)="(assets\/[^"]+)"/g, `$1="${GITHUB_RAW}/$2"`)
    .replace(/(href)="(cv\/[^"]+)"/g, `$1="/cv"`);
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><path d="M20 80 V24 L68 80" stroke="#f4f4f5" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 20 L80 76 V20" stroke="#f4f4f5" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FAVICON_DATA_URI = `data:image/svg+xml,${encodeURIComponent(FAVICON_SVG)}`;

function pageHtml(readmeBody) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>N1N4U — Majesh Kumar (Nandu)</title>
  <meta name="description" content="GitHub profile &amp; CV for Nandu (N1N4U)" />
  <link rel="icon" type="image/svg+xml" href="${FAVICON_DATA_URI}" />
  <link rel="shortcut icon" type="image/svg+xml" href="${FAVICON_DATA_URI}" />
  <script>
    (function () {
      var saved = localStorage.getItem('n1n4u-theme');
      var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      document.documentElement.dataset.theme = saved || (prefersLight ? 'light' : 'dark');
    })();
  </script>
  <style>
    :root, [data-theme="dark"] {
      color-scheme: dark;
      --bg: #0b0d0e;
      --dock: rgba(20, 23, 27, 0.72);
      --card: #111418;
      --border: rgba(255, 255, 255, 0.12);
      --border-strong: rgba(255, 255, 255, 0.22);
      --text: #e6edf3;
      --muted: #8b949e;
      --accent: #39d353;
      --accent-soft: rgba(57, 211, 83, 0.16);
      --item-hover: rgba(255, 255, 255, 0.10);
      --shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
      --tip-bg: #161b22;
    }
    [data-theme="light"] {
      color-scheme: light;
      --bg: #ffffff;
      --dock: rgba(255, 255, 255, 0.78);
      --card: #f6f8fa;
      --border: rgba(31, 35, 40, 0.14);
      --border-strong: rgba(31, 35, 40, 0.24);
      --text: #1f2328;
      --muted: #57606a;
      --accent: #1a7f37;
      --accent-soft: rgba(26, 127, 55, 0.12);
      --item-hover: rgba(31, 35, 40, 0.08);
      --shadow: 0 10px 30px rgba(31, 35, 40, 0.16);
      --tip-bg: #ffffff;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      transition: background 0.2s ease, color 0.2s ease;
    }
    .container {
      width: 100%;
      max-width: 1440px;
      margin: 0 auto;
      padding: 20px clamp(12px, 2.5vw, 32px) 48px;
    }
    main { width: 100%; }
    main img { max-width: 100%; height: auto; }

    /* Floating macOS-style vertical dock (right side on desktop) */
    @keyframes dockBob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.5px); }
    }
    .dock {
      position: fixed;
      right: 18px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 50;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 10px;
      border: 1px solid var(--border);
      border-radius: 22px;
      background: var(--dock);
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      box-shadow: var(--shadow);
    }
    .dock-sep {
      width: 28px;
      height: 1px;
      background: var(--border);
      margin: 2px 0;
    }
    .dock-item {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 50px;
      height: 50px;
      border-radius: 15px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--c, var(--text));
      text-decoration: none;
      cursor: pointer;
      animation: dockBob 3.2s ease-in-out infinite;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .dock-item:nth-of-type(1) { animation-delay: 0s; }
    .dock-item:nth-of-type(2) { animation-delay: 0.2s; }
    .dock-item:nth-of-type(3) { animation-delay: 0.4s; }
    .dock-item:nth-of-type(4) { animation-delay: 0.6s; }
    .dock-item:nth-of-type(5) { animation-delay: 0.8s; }
    .dock-item:nth-of-type(6) { animation-delay: 1.0s; }
    .dock-item:nth-of-type(7) { animation-delay: 1.2s; }
    .dock-item.c-home { --c: #58a6ff; }
    .dock-item.c-cv { --c: #39d353; }
    .dock-item.c-open { --c: #ffa657; }
    .dock-item.c-dl { --c: #bc8cff; }
    .dock-item.c-mail { --c: #ea4335; }
    .dock-item.c-gh { --c: var(--text); }
    .dock-item.c-theme { --c: #f7df1e; }
    [data-theme="light"] .dock-item.c-theme { --c: #6366f1; }
    .dock-item:hover {
      animation: none;
      background: var(--item-hover);
      border-color: var(--c);
      transform: scale(1.18) translateX(-4px);
    }
    .dock-item.active,
    .dock-item.accent {
      background: var(--accent-soft);
      border-color: rgba(57, 211, 83, 0.35);
    }
    .dock-item svg {
      width: 24px;
      height: 24px;
      stroke: currentColor;
      fill: none;
      stroke-width: 1.9;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .dock-item .tip {
      position: absolute;
      right: calc(100% + 12px);
      top: 50%;
      transform: translateY(-50%) translateX(4px);
      padding: 4px 9px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--tip-bg);
      color: var(--text);
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.14s ease, transform 0.14s ease;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
    }
    .dock-item:hover .tip {
      opacity: 1;
      transform: translateY(-50%) translateX(0);
    }

    /* Hidden CV viewer until clicked */
    .cv-section {
      display: none;
      margin-top: 24px;
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      background: var(--card);
    }
    .cv-section.open { display: block; }
    .cv-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 12px;
      font-weight: 700;
      color: var(--accent);
    }
    .cv-actions { display: flex; gap: 8px; }
    .cv-btn {
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 11.5px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text);
      text-decoration: none;
      cursor: pointer;
    }
    .cv-btn:hover { background: var(--item-hover); }
    .cv-frame {
      width: 100%;
      height: min(82vh, 880px);
      border: 0;
      display: block;
      background: #1f2328;
    }

    /* Give desktop breathing room on the right for the bigger dock */
    @media (min-width: 769px) {
      .container { padding-right: 98px; }
    }

    /* Mobile bottom horizontal dock */
    @media (max-width: 768px) {
      .container { padding-bottom: 92px; }
      .dock {
        right: auto;
        top: auto;
        bottom: 14px;
        left: 50%;
        transform: translateX(-50%);
        flex-direction: row;
        gap: 4px;
        padding: 6px 8px;
        border-radius: 16px;
      }
      .dock-sep {
        width: 1px;
        height: 22px;
        margin: 0 2px;
      }
      .dock-item {
        width: 38px;
        height: 38px;
      }
      .dock-item:hover {
        transform: scale(1.12) translateY(-3px);
      }
      .dock-item .tip { display: none; }
      .cv-frame { height: 62vh; }
    }
  </style>
</head>
<body>
  <div class="container">
    <main id="readme">${readmeBody}</main>
    <section id="cv" class="cv-section" aria-hidden="true">
      <div class="cv-header">
        <span>&gt; CV / RESUME</span>
        <div class="cv-actions">
          <a class="cv-btn" href="/cv" target="_blank" rel="noopener">Fullscreen ↗</a>
          <button class="cv-btn" id="cvClose" type="button">Close ✕</button>
        </div>
      </div>
      <iframe id="cvFrame" class="cv-frame" title="Majesh Kumar CV"></iframe>
    </section>
  </div>

  <!-- macOS-style floating dock (right side on desktop, bottom on mobile) -->
  <nav class="dock" aria-label="Quick actions">
    <a class="dock-item c-home" href="#" aria-label="Top">
      <svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>
      <span class="tip">Home</span>
    </a>
    <div class="dock-sep"></div>
    <button class="dock-item c-cv accent" id="cvToggle" type="button" aria-label="View CV">
      <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>
      <span class="tip">View CV</span>
    </button>
    <a class="dock-item c-open" href="/cv" target="_blank" rel="noopener" aria-label="Open PDF">
      <svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>
      <span class="tip">Open PDF</span>
    </a>
    <a class="dock-item c-dl" href="/cv?download=1" aria-label="Download CV">
      <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
      <span class="tip">Download CV</span>
    </a>
    <a class="dock-item c-mail" href="mailto:me@n1n4u.in" aria-label="Contact">
      <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
      <span class="tip">Contact</span>
    </a>
    <a class="dock-item c-gh" href="https://github.com/N1N4U" target="_blank" rel="noopener" aria-label="GitHub">
      <svg viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
      <span class="tip">GitHub</span>
    </a>
    <div class="dock-sep"></div>
    <button class="dock-item c-theme" id="themeToggle" type="button" aria-label="Toggle theme">
      <svg id="themeIcon" viewBox="0 0 24 24"></svg>
      <span class="tip" id="themeTip">Theme</span>
    </button>
  </nav>

  <script>
    (function () {
      var root = document.documentElement;
      var themeBtn = document.getElementById('themeToggle');
      var themeIcon = document.getElementById('themeIcon');
      var themeTip = document.getElementById('themeTip');
      var cvBtn = document.getElementById('cvToggle');
      var cvClose = document.getElementById('cvClose');
      var cvSection = document.getElementById('cv');
      var cvFrame = document.getElementById('cvFrame');

      var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>';
      var MOON = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';

      function applyTheme(theme) {
        root.dataset.theme = theme;
        themeIcon.innerHTML = theme === 'light' ? MOON : SUN;
        themeTip.textContent = theme === 'light' ? 'Dark mode' : 'Light mode';
        document.querySelectorAll('#readme picture').forEach(function (pic) {
          var img = pic.querySelector('img');
          var src = pic.querySelector('source');
          if (!img) return;
          if (!img.dataset.darkSrc) img.dataset.darkSrc = img.getAttribute('src') || '';
          if (src && !img.dataset.lightSrc) img.dataset.lightSrc = src.getAttribute('srcset') || '';
          if (src) src.setAttribute('media', 'not all');
          if (theme === 'light' && img.dataset.lightSrc) {
            img.setAttribute('src', img.dataset.lightSrc);
          } else if (img.dataset.darkSrc) {
            img.setAttribute('src', img.dataset.darkSrc);
          }
        });
      }

      applyTheme(root.dataset.theme || 'dark');

      themeBtn.addEventListener('click', function () {
        var next = root.dataset.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('n1n4u-theme', next);
        applyTheme(next);
      });

      function openCv() {
        if (!cvFrame.getAttribute('src')) cvFrame.setAttribute('src', '/cv');
        cvSection.classList.add('open');
        cvSection.setAttribute('aria-hidden', 'false');
        cvBtn.classList.add('active');
        cvSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      function closeCv() {
        cvSection.classList.remove('open');
        cvSection.setAttribute('aria-hidden', 'true');
        cvBtn.classList.remove('active');
      }

      cvBtn.addEventListener('click', function () {
        if (cvSection.classList.contains('open')) closeCv();
        else openCv();
      });
      cvClose.addEventListener('click', closeCv);

      document.querySelectorAll('a[href="/cv"], a[href*="majesh_kumar_cv.pdf"]').forEach(function (a) {
        if (a.closest('.dock') || a.closest('.cv-section')) return;
        a.addEventListener('click', function (e) {
          e.preventDefault();
          openCv();
        });
      });
    })();
  </script>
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

    if (url.pathname === '/favicon.ico' || url.pathname === '/favicon.svg') {
      return new Response(FAVICON_SVG, {
        status: 200,
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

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
