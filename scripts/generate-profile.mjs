#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.GITHUB_USERNAME || 'N1N4U';
const DISPLAY_NAME = 'Nandu';
const LOCATION = 'Venjaramoodu · IST';
const EMAIL = 'me@n1n4u.in';
const BIRTHDAY = '2004-12-09T00:00:00Z';
const TOKEN = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN || '';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets');
const LOGOS_DIR = path.join(OUT_DIR, 'logos');
const ICONS_PATH = path.join(__dirname, 'icons-data.json');
const PRIVATE_CACHE_PATH = path.join(__dirname, 'private-stats-cache.json');

// Map a public showcase repo name -> private repo holding its real source code (languages ONLY, never exposes private repo name/url)
const PRIVATE_LANG_SOURCE = {
  Hex: 'hex-private',
};

const THEMES = {
  dark: {
    id: 'dark',
    border: '#30363d',
    divider: '#21262d',
    text: '#e6edf3',
    subtext: '#8b949e',
    muted: '#6e7681',
    leader: '#484f58',
    green: '#39d353',
    blue: '#58a6ff',
    blueBright: '#79c0ff',
    orange: '#ffa657',
    purple: '#bc8cff',
    rose: '#f778ba',
    heat: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
    nodeCenter: '#0d1117',
    ringStroke: '#30363d',
    packet: '#ffffff',
    iconBg: '#161b22',
    invertHex: '#e6edf3',
  },
  light: {
    id: 'light',
    border: '#d0d7de',
    divider: '#d8dee4',
    text: '#1f2328',
    subtext: '#57606a',
    muted: '#6e7781',
    leader: '#afb8c1',
    green: '#1a7f37',
    blue: '#0969da',
    blueBright: '#0550ae',
    orange: '#bc4c00',
    purple: '#8250df',
    rose: '#bf3989',
    heat: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
    nodeCenter: '#ffffff',
    ringStroke: '#d0d7de',
    packet: '#1f2328',
    iconBg: '#f6f8fa',
    invertHex: '#1f2328',
  },
};

const LANG_COLORS = {
  Rust: '#dea584',
  TypeScript: '#3178c6',
  Go: '#00add8',
  Shell: '#89e051',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  CSS: '#663399',
  Svelte: '#ff3e00',
  HTML: '#e34c26',
  Dart: '#00b4ab',
  Kotlin: '#a97bff',
  Java: '#b07219',
  PowerShell: '#012456',
  'Inno Setup': '#264b99',
  Batchfile: '#c1f12e',
};

const FEATURED_ORDER = ['dcp', 'AIDE', 't3pro', 'Hex'];

// Proper categorization:
// - Git moved to DevOps & Infra
// - Tauri & Wails placed in Frameworks (desktop app frameworks)
// - Row 1: Backend | Database | Frontend
// - Row 2: Frameworks
// - Row 3: DevOps & Infra
// - Row 4: Core Skills
const STACK_LAYOUT = {
  backend: [
    { slug: 'rust', title: 'Rust' },
    { slug: 'go', title: 'Go' },
    { slug: 'python', title: 'Python' },
    { slug: 'typescript', title: 'TypeScript' },
    { slug: 'javascript', title: 'JavaScript' },
  ],
  database: [
    { slug: 'sqlite', title: 'SQLite' },
    { slug: 'postgresql', title: 'SQL / PostgreSQL' },
    { slug: 'mongodb', title: 'MongoDB' },
    { slug: 'json', title: 'JSON / YAML' },
    { slug: 'redis', title: 'Redis' },
  ],
  frontend: [
    { slug: 'react', title: 'React' },
    { slug: 'flutter', title: 'Flutter' },
    { slug: 'html5', title: 'HTML5' },
    { slug: 'css', title: 'CSS' },
    { slug: 'javascript', title: 'JavaScript' },
  ],
  frameworks: [
    { slug: 'hono', title: 'Hono' },
    { slug: 'express', title: 'Express' },
    { slug: 'flask', title: 'Flask' },
    { slug: 'fastapi', title: 'FastAPI' },
    { slug: 'tauri', title: 'Tauri' },
    { slug: 'wails', title: 'Wails' },
    { slug: 'react', title: 'React Native' },
    { slug: 'nextdotjs', title: 'Next.js' },
    { slug: 'svelte', title: 'Svelte' },
  ],
  devops: [
    { slug: 'docker', title: 'Docker' },
    { slug: 'nginx', title: 'Nginx' },
    { slug: 'git', title: 'Git' },
    { slug: 'firewall', title: 'Firewall' },
    { slug: 'ubuntu', title: 'Ubuntu' },
    { slug: 'debian', title: 'Debian' },
    { slug: 'alpinelinux', title: 'Alpine' },
    { slug: 'cloudflare', title: 'Cloudflare' },
  ],
  skills: ['Backend', 'Frontend', 'DevOps', 'UI / UX', 'Performance Optimization'],
};

const SOCIALS = [
  { slug: 'discord', label: 'Discord', url: 'https://discord.gg/users/1093946948928680008' },
  { slug: 'instagram', label: 'Instagram', url: 'https://instagram.com/n1n4u' },
  { slug: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/majesh-kumar' },
  { slug: 'reddit', label: 'Reddit', url: 'https://reddit.com/user/n1n4u' },
  { slug: 'twitch', label: 'Twitch', url: 'https://twitch.tv/n1n4u' },
  { slug: 'x', label: 'X', url: 'https://x.com/n1n4u' },
  { slug: 'youtube', label: 'YouTube', url: 'https://youtube.com/@Nandujith' },
  { slug: 'gmail', label: 'Email', url: `mailto:${EMAIL}` },
];

function esc(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function headers() {
  const h = {
    'User-Agent': 'n1n4u-profile-generator',
    Accept: 'application/vnd.github+json',
  };
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  return h;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchGraphql(query) {
  if (!TOKEN) return null;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data || null;
}

async function fetchDataUri(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'n1n4u-profile-generator' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const mime = (res.headers.get('content-type') || 'image/png').split(';')[0].trim();
  const buf = Buffer.from(await res.arrayBuffer());
  return `data:${mime};base64,${buf.toString('base64')}`;
}

async function resolveProjectLogo(repoName) {
  const exts = ['.svg', '.png', '.jpg', '.jpeg'];
  let files = [];
  try {
    files = await fs.readdir(LOGOS_DIR);
  } catch {
    return null;
  }
  const target = repoName.toLowerCase();
  const match = files.find((f) => {
    const ext = path.extname(f).toLowerCase();
    const base = path.basename(f, ext).toLowerCase();
    return base === target && exts.includes(ext);
  });
  if (!match) return null;
  const fullPath = path.join(LOGOS_DIR, match);
  const ext = path.extname(match).toLowerCase();
  const buf = await fs.readFile(fullPath);
  const mime =
    ext === '.svg' ? 'image/svg+xml'
      : ext === '.png' ? 'image/png'
        : 'image/jpeg';
  return {
    dataUri: `data:${mime};base64,${buf.toString('base64')}`,
    isSvg: ext === '.svg',
    isLightSvg: ext === '.svg' && /#f4f4f5|#fff|#ffffff|white/i.test(buf.toString('utf8')),
  };
}

// Inline vector icon helper (zero <image href="data:image/svg+xml">, 100% GitHub Camo-safe!)
function inlineIcon(iconsData, slug, x, y, size, t, title = '') {
  const icon = iconsData[slug];
  if (!icon) {
    return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 4}" fill="${t.muted}"/>`;
  }
  const [, , vw, vh] = icon.viewBox.split(/\s+/).map(Number);
  const scale = size / Math.max(vw || 24, vh || 24);
  const fill = icon.color === 'theme' ? t.invertHex : `#${icon.color}`;
  const pathEls = icon.paths.map((d) => `<path d="${d}" fill="${fill}"/>`).join('');
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(4)})">${title ? `<title>${esc(title)}</title>` : ''}${pathEls}</g>`;
}

// Privacy-safe private repo stats loader & saver (stores ONLY aggregate byte counts + counts, NEVER repo names/URLs!)
async function loadPrivateStats() {
  if (TOKEN) {
    try {
      let page = 1;
      const privateRepos = [];
      while (true) {
        const list = await fetchJson(
          `https://api.github.com/user/repos?visibility=private&affiliation=owner&per_page=100&page=${page}`
        );
        if (!Array.isArray(list) || list.length === 0) break;
        privateRepos.push(...list.filter((r) => !r.fork));
        if (list.length < 100) break;
        page += 1;
      }
      if (privateRepos.length > 0) {
        const langBytes = {};
        const showcaseLangOverrides = {};
        const privateNameMap = new Map(privateRepos.map((r) => [r.name.toLowerCase(), r]));
        const reverseMap = new Map(
          Object.entries(PRIVATE_LANG_SOURCE).map(([pub, priv]) => [priv.toLowerCase(), pub])
        );

        for (const r of privateRepos) {
          try {
            const l = await fetchJson(r.languages_url);
            for (const [k, v] of Object.entries(l)) {
              langBytes[k] = (langBytes[k] || 0) + v;
            }
            const pubAlias = reverseMap.get(r.name.toLowerCase());
            if (pubAlias) {
              const sorted = Object.entries(l).sort((a, b) => b[1] - a[1]);
              if (sorted.length > 0) {
                showcaseLangOverrides[pubAlias] = {
                  primary: sorted[0][0],
                  langs: sorted.map(([k]) => k),
                };
              }
            }
          } catch {
            // ignore individual lookup errors
          }
        }

        // Also check GraphQL private + all-time contribution counts
        let privateContribs = 0;
        let totalContribsGraphql = 0;
        let allTimeContribs = 0;
        try {
          const gql = await fetchGraphql(
            `query { viewer { contributionsCollection { restrictedContributionsCount totalCommitContributions contributionCalendar { totalContributions } } } }`
          );
          if (gql?.viewer?.contributionsCollection) {
            privateContribs = gql.viewer.contributionsCollection.restrictedContributionsCount || 0;
            totalContribsGraphql = gql.viewer.contributionsCollection.contributionCalendar?.totalContributions || 0;
          }
          const currentYear = new Date().getUTCFullYear();
          const yearQueries = [];
          for (let yr = 2023; yr <= currentYear; yr++) {
            yearQueries.push(
              `y${yr}: contributionsCollection(from: "${yr}-01-01T00:00:00Z", to: "${yr}-12-31T23:59:59Z") { contributionCalendar { totalContributions } }`
            );
          }
          const allGql = await fetchGraphql(`query { viewer { ${yearQueries.join(' ')} } }`);
          if (allGql?.viewer) {
            for (let yr = 2023; yr <= currentYear; yr++) {
              allTimeContribs += allGql.viewer[`y${yr}`]?.contributionCalendar?.totalContributions || 0;
            }
          }
        } catch {
          // non-fatal
        }

        const cached = {
          privateRepoCount: privateRepos.length,
          privateLangBytes: langBytes,
          showcaseLangOverrides,
          privateContribs,
          totalContribsGraphql,
          allTimeContribs,
        };
        await fs.writeFile(PRIVATE_CACHE_PATH, JSON.stringify(cached, null, 2), 'utf8');
        return cached;
      }
    } catch {
      // fall back to cached aggregate file if running with unprivileged default token
    }
  }
  try {
    return JSON.parse(await fs.readFile(PRIVATE_CACHE_PATH, 'utf8'));
  } catch {
    return {
      privateRepoCount: null,
      privateLangBytes: {},
      showcaseLangOverrides: {},
      privateContribs: 0,
      totalContribsGraphql: 0,
    };
  }
}

async function fetchContributions(username) {
  const res = await fetch(`https://github.com/users/${username}/contributions`, {
    headers: { 'User-Agent': 'n1n4u-profile-generator' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for contributions`);
  const html = await res.text();

  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalYear = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : 0;

  const days = [];
  const tdRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  let m;
  while ((m = tdRegex.exec(html)) !== null) {
    const tag = m[0];
    const lvlMatch = tag.match(/data-level="(\d)"/);
    days.push({
      date: m[1],
      level: lvlMatch ? Number(lvlMatch[1]) : 0,
    });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  let bestStreak = 0;
  let running = 0;
  for (const d of days) {
    if (d.level > 0) {
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (i === days.length - 1 && days[i].level === 0) continue;
    if (days[i].level > 0) currentStreak += 1;
    else break;
  }

  return { totalYear, days, bestStreak, currentStreak };
}

function calcUptime(isoDate) {
  const start = new Date(isoDate);
  const now = new Date();
  let years = now.getUTCFullYear() - start.getUTCFullYear();
  let months = now.getUTCMonth() - start.getUTCMonth();
  let days = now.getUTCDate() - start.getUTCDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
    days += prevMonth.getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return `${years} years, ${months} months, ${days} days`;
}

function wrapText(text, maxChars = 46, maxLines = 2) {
  const clean = (text || 'No description provided.').replace(/\s+/g, ' ').trim();
  const words = clean.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (candidate.length <= maxChars) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  const joined = lines.join(' ');
  if (joined.length < clean.length) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length > maxChars - 1 ? `${last.slice(0, maxChars - 1)}…` : `${last}…`;
  }
  return lines;
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function identiconSvg(seed, color, bg) {
  const hash = hashString(seed);
  const cell = 7;
  const pad = 10;
  const rects = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const bit = (hash >> ((row * 3 + col) % 31)) & 1;
      if (bit) {
        const x1 = pad + col * cell;
        const y = pad + row * cell;
        rects.push(`<rect x="${x1}" y="${y}" width="${cell}" height="${cell}" rx="1.2" fill="${color}" opacity="${row === 2 ? '1' : '0.88'}"/>`);
        const mirrorCol = 4 - col;
        if (mirrorCol !== col) {
          const x2 = pad + mirrorCol * cell;
          rects.push(`<rect x="${x2}" y="${y}" width="${cell}" height="${cell}" rx="1.2" fill="${color}" opacity="${row === 2 ? '1' : '0.88'}"/>`);
        }
      }
    }
  }
  return `<rect width="55" height="55" rx="10" fill="${bg}" stroke="${color}" stroke-opacity="0.3" stroke-width="1"/>${rects.join('')}`;
}

function dots(label, value, width = 56) {
  const count = Math.max(2, width - label.length - String(value).length - 2);
  return '.'.repeat(count);
}

// ------------------------------------------------------------
// 1. HERO NEOFETCH CARD (no leading dots, me@n1n4u.in, Public/Private spelled out, labeled 26w pulse)
// ------------------------------------------------------------
function renderHero(data, t) {
  const { user, privateRepos, totalStars, totalForks, topRepo, topLangs, totalContribs, githubUptime, aliveUptime, eventsCount, avatarDataUri, contribs } = data;
  const topLangStr = topLangs.slice(0, 3).map((l) => `${l.name} ${Math.round(l.rawPct)}%`).join(', ');
  const topRepoStr = `${topRepo.name} (${topRepo.stargazers_count} ★)`;
  const reposLabel = privateRepos !== null ? `${user.public_repos} public / ${privateRepos} private` : `${user.public_repos} public`;

  const sparkDays = contribs.days.slice(-26 * 7);
  const blockChars = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
  const bucket = [];
  for (let i = 0; i < 26; i++) {
    const slice = sparkDays.slice(i * 7, (i + 1) * 7);
    const sum = slice.reduce((acc, d) => acc + d.level, 0);
    const ratio = sum / Math.max(1, slice.length * 4);
    const idx = ratio === 0 ? 0 : Math.min(7, Math.max(1, Math.round(ratio * 7)));
    bucket.push(blockChars[idx]);
  }
  const sparkline = bucket.join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="430" viewBox="0 0 880 430" role="img" aria-label="Neofetch GitHub profile card for ${USERNAME}">
  <defs>
    <clipPath id="heroAvatarClip"><rect x="44" y="84" width="196" height="196" rx="16"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="879" height="429" rx="8" fill="none" stroke="${t.border}"/>

  <!-- Left panel: real GitHub avatar -->
  <rect x="43" y="83" width="198" height="198" rx="17" fill="none" stroke="${t.border}" stroke-width="1.5"/>
  ${avatarDataUri
    ? `<image href="${avatarDataUri}" x="44" y="84" width="196" height="196" preserveAspectRatio="xMidYMid slice" clip-path="url(#heroAvatarClip)"/>`
    : `<rect x="44" y="84" width="196" height="196" rx="16" fill="${t.iconBg}"/><text x="142" y="192" text-anchor="middle" font-family="ui-monospace, monospace" font-size="36" font-weight="800" fill="${t.text}">N1</text>`}
  <text x="142" y="316" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="18" font-weight="700" fill="${t.text}">${DISPLAY_NAME}</text>
  <text x="142" y="338" text-anchor="middle" font-family="'Consolas', 'Menlo', ui-monospace, monospace" font-size="13" fill="${t.blue}">@${USERNAME}</text>

  <!-- Right panel: clean neofetch telemetry (no leading dots) -->
  <text x="284" y="46" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> ${USERNAME}@github </tspan><tspan fill="${t.divider}">──────────────────────────────────────────────</tspan></text>
  <text x="284" y="69" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">GitHub: </tspan><tspan fill="${t.leader}">${dots('GitHub', githubUptime, 56)}</tspan><tspan fill="${t.text}"> ${esc(githubUptime)}</tspan></text>
  <text x="284" y="92" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Alive: </tspan><tspan fill="${t.leader}">${dots('Alive', aliveUptime, 56)}</tspan><tspan fill="${t.text}"> ${esc(aliveUptime)}</tspan></text>
  <text x="284" y="115" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Location: </tspan><tspan fill="${t.leader}">${dots('Location', LOCATION, 56)}</tspan><tspan fill="${t.text}"> ${esc(LOCATION)}</tspan></text>
  <text x="284" y="138" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Languages: </tspan><tspan fill="${t.leader}">${dots('Languages', topLangStr, 56)}</tspan><tspan fill="${t.text}"> ${esc(topLangStr)}</tspan></text>

  <text x="284" y="172" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> Contact </tspan><tspan fill="${t.divider}">────────────────────────────────────────────────────</tspan></text>
  <text x="284" y="195" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Email: </tspan><tspan fill="${t.leader}">${dots('Email', EMAIL, 56)}</tspan><tspan fill="${t.text}"> ${esc(EMAIL)}</tspan></text>
  <text x="284" y="218" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">GitHub: </tspan><tspan fill="${t.leader}">${dots('GitHub', `github.com/${USERNAME}`, 56)}</tspan><tspan fill="${t.text}"> github.com/${USERNAME}</tspan></text>

  <text x="284" y="252" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> GitHub Stats </tspan><tspan fill="${t.divider}">───────────────────────────────────────────────</tspan></text>
  <text x="284" y="275" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Repos: </tspan><tspan fill="${t.leader}">${dots('Repos', reposLabel, 56)}</tspan><tspan fill="${t.blueBright}"> ${esc(reposLabel)}</tspan></text>
  <text x="284" y="298" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Stars: </tspan><tspan fill="${t.leader}">${dots('Stars', totalStars, 24)}</tspan><tspan fill="${t.blueBright}"> ${totalStars}</tspan><tspan fill="${t.divider}">  |  </tspan><tspan fill="${t.orange}">Forks: </tspan><tspan fill="${t.leader}">${dots('Forks', totalForks, 27)}</tspan><tspan fill="${t.blueBright}"> ${totalForks}</tspan></text>
  <text x="284" y="321" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Followers: </tspan><tspan fill="${t.leader}">${dots('Followers', user.followers, 24)}</tspan><tspan fill="${t.blueBright}"> ${user.followers}</tspan><tspan fill="${t.divider}">  |  </tspan><tspan fill="${t.orange}">Top: </tspan><tspan fill="${t.leader}">${dots('Top', topRepoStr, 27)}</tspan><tspan fill="${t.text}"> ${esc(topRepoStr)}</tspan></text>

  <text x="284" y="355" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> Last 12 Months </tspan><tspan fill="${t.divider}">─────────────────────────────────────────────</tspan></text>
  <text x="284" y="378" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="14.6"><tspan fill="${t.orange}">Contribs: </tspan><tspan fill="${t.leader}">${dots('Contribs', totalContribs, 24)}</tspan><tspan fill="${t.blueBright}"> ${totalContribs}</tspan><tspan fill="${t.divider}">  |  </tspan><tspan fill="${t.orange}">Events: </tspan><tspan fill="${t.leader}">${dots('Events', eventsCount, 27)}</tspan><tspan fill="${t.blueBright}"> ${eventsCount}</tspan></text>
  <text x="284" y="405" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="12.5"><tspan fill="${t.muted}">26w activity  </tspan><tspan fill="${t.green}" font-size="14.6" letter-spacing="2.2">${esc(sparkline)}</tspan></text>
</svg>`;
}

// ------------------------------------------------------------
// 2. SYNCED ANIMATED SOCIAL ICONS (clickable individual SVGs!)
// ------------------------------------------------------------
function renderSocialIcon(social, index, iconsData, t) {
  const delay = (index * 0.16).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 46 46" role="img" aria-label="${esc(social.label)}">
  <style>
    @keyframes socialFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    .s-wrap { animation: socialFloat 2.6s ease-in-out ${delay}s infinite; }
    @media (prefers-reduced-motion: reduce) { .s-wrap { animation: none; } }
  </style>
  <g class="s-wrap">
    <rect x="2" y="4" width="42" height="40" rx="10" fill="none" stroke="${t.border}" stroke-width="1.2"/>
    ${inlineIcon(iconsData, social.slug, 13, 14, 20, t, social.label)}
  </g>
</svg>`;
}

// ------------------------------------------------------------
// 3. KPI BAR — 5 SEPARATE BOXES (Public & Private separated!)
// ------------------------------------------------------------
function renderKpiBar(data, t) {
  const contribVal = data.allTimeContribs > 0 ? data.allTimeContribs : data.totalContribs;
  const contribLbl = data.allTimeContribs > 0 ? 'CONTRIBUTIONS (ALL)' : 'CONTRIBUTIONS (1Y)';
  const items = [
    { value: contribVal.toLocaleString('en-US'), label: contribLbl },
    { value: String(data.user.public_repos), label: 'PUBLIC REPOS' },
    { value: data.privateRepos !== null ? String(data.privateRepos) : '—', label: 'PRIVATE REPOS' },
    { value: String(data.totalStars), label: 'TOTAL STARS' },
    { value: `${data.contribs.bestStreak}d`, label: 'BEST STREAK' },
  ];
  const gap = 10;
  const boxW = (880 - gap * (items.length - 1)) / items.length;
  const boxes = items.map((it, i) => {
    const x = i * (boxW + gap);
    return `<rect x="${(x + 0.5).toFixed(1)}" y="0.5" width="${(boxW - 1).toFixed(1)}" height="87" rx="10" fill="none" stroke="${t.border}"/>
    <text x="${(x + boxW / 2).toFixed(1)}" y="40" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="25" font-weight="700" fill="${t.text}">${esc(it.value)}</text>
    <text x="${(x + boxW / 2).toFixed(1)}" y="62" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="9.6" letter-spacing="0.9" fill="${t.muted}">${esc(it.label)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="88" viewBox="0 0 880 88" role="img" aria-label="GitHub profile KPI summary">
  ${boxes.join('')}
</svg>`;
}

// ------------------------------------------------------------
// 4. STANDALONE LANGUAGES CARD (Public + Private aggregated!)
// ------------------------------------------------------------
function renderLanguages(data, t) {
  const topLangs = data.topLangs.slice(0, 6);
  const allLangs = data.topLangs;
  const barWidth = 824;
  let cursor = 28;
  const barSegments = allLangs.map((l, idx) => {
    const w = idx === allLangs.length - 1
      ? Math.max(4, 28 + barWidth - cursor)
      : Math.max(4, Math.round((l.rawPct / 100) * barWidth));
    const seg = `<rect x="${cursor}" y="48" width="${w}" height="10" fill="${l.color}"/>`;
    cursor += w;
    return seg;
  });

  const legendItems = topLangs.map((l, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 28 + col * 276;
    const y = 80 + row * 24;
    return `<circle cx="${x + 5}" cy="${y - 4}" r="4.5" fill="${l.color}"/>
      <text x="${x + 17}" y="${y}" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="12" fill="${t.subtext}">${esc(l.name)} <tspan fill="${t.text}" font-weight="600">${l.pct}%</tspan></text>`;
  });

  const scopeLabel = data.hasPrivateLangs
    ? `${data.allLangCount} DETECTED · PUBLIC + PRIVATE`
    : `${data.allLangCount} DETECTED · VERIFIED FROM REPOS`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="126" viewBox="0 0 880 126" role="img" aria-label="Top languages verified from public and private repositories">
  <defs>
    <clipPath id="langBarClip"><rect x="28" y="48" width="${barWidth}" height="10" rx="5"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="879" height="125" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="30" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; LANGUAGES</text>
  <text x="852" y="30" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10.2" fill="${t.muted}">${scopeLabel}</text>
  <rect x="28" y="48" width="${barWidth}" height="10" rx="5" fill="${t.heat[0]}"/>
  <g clip-path="url(#langBarClip)">${barSegments.join('')}</g>
  ${legendItems.join('')}
</svg>`;
}

// ------------------------------------------------------------
// 5. PROJECT METRO (Language + sub-branches -> Avatar -> Repo)
//    Hex pulls real languages anonymously from hex-private!
// ------------------------------------------------------------
function renderMetroMap(data, t) {
  const repos = data.featuredRepos.slice(0, 4);
  const cx = 440;
  const cy = 176;
  const rowYs = [74, 146, 218, 290];

  const trackSvg = repos.map((repo, i) => {
    const y = rowYs[i];
    const mainLang = repo._displayLang || repo.language || 'Code';
    const color = LANG_COLORS[mainLang] || '#8b949e';
    const subLangs = (repo._langs || []).filter((l) => l !== mainLang).slice(0, 2);

    const dIn = `M 148 ${y} L 288 ${y} L ${cx - 46} ${cy + (i - 1.5) * 8} L ${cx} ${cy}`;
    const dOut = `M ${cx} ${cy} L ${cx + 46} ${cy + (i - 1.5) * 8} L 592 ${y} L 700 ${y}`;
    const dur = `${(3.1 + i * 0.45).toFixed(2)}s`;

    const subBranchSvg = subLangs.map((sub, j) => {
      const subY = y + (j === 0 ? 22 : -22);
      const subColor = LANG_COLORS[sub] || t.muted;
      const mergeX = 216 + j * 34;
      return `
        <path d="M 118 ${subY} L ${mergeX - 10} ${subY} L ${mergeX} ${y}" fill="none" stroke="${subColor}" stroke-width="2" stroke-linecap="round" opacity="0.78"/>
        <circle cx="118" cy="${subY}" r="3" fill="${subColor}"/>
        <text x="111" y="${subY + 3.5}" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="9.2" fill="${t.subtext}">${esc(sub)}</text>`;
    }).join('');

    const langLabel = mainLang.toUpperCase();
    const tagW = Math.max(78, langLabel.length * 7.6 + 22);
    const metrics = repo.forks_count > 0 ? `★ ${repo.stargazers_count} · ⑂ ${repo.forks_count}` : `★ ${repo.stargazers_count}`;

    return `
      ${subBranchSvg}
      <path d="${dIn}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
      <path d="${dOut}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
      <circle r="4" fill="${t.packet}" stroke="${color}" stroke-width="1.8">
        <animateMotion dur="${dur}" repeatCount="indefinite" path="${dIn}"/>
      </circle>
      <circle r="4" fill="${t.packet}" stroke="${color}" stroke-width="1.8" opacity="0">
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.95;1" dur="${dur}" begin="${(0.6 + i * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
        <animateMotion dur="${dur}" begin="${(0.6 + i * 0.4).toFixed(1)}s" repeatCount="indefinite" path="${dOut}"/>
      </circle>
      <rect x="28" y="${y - 12}" width="${tagW}" height="24" rx="12" fill="${color}"/>
      <text x="${28 + tagW / 2}" y="${y + 4}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="9.5" font-weight="800" fill="#0d1117">${esc(langLabel)}</text>
      <circle cx="700" cy="${y}" r="7" fill="${t.nodeCenter}" stroke="${color}" stroke-width="3"/>
      <text x="716" y="${y - 2}" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="13" font-weight="700" fill="${t.text}">${esc(repo.name)}</text>
      <text x="716" y="${y + 13}" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="600" fill="${color}">${metrics}</text>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="350" viewBox="0 0 880 350" role="img" aria-label="Language to repository metro map for ${USERNAME}">
  <style>
    @keyframes pulseRing { 0% { r: 36; opacity: 0.55; } 100% { r: 74; opacity: 0; } }
    .radar { animation: pulseRing 3.4s ease-out infinite; }
    @media (prefers-reduced-motion: reduce) { .radar { animation: none; opacity: 0.15; } }
  </style>
  <defs>
    <clipPath id="metroAvatarClip"><circle cx="${cx}" cy="${cy}" r="34"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="879" height="349" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="28" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; PROJECT METRO</text>
  <text x="852" y="28" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" fill="${t.muted}">LANGUAGES (+ SUB-BRANCHES) → REPOS</text>
  <circle cx="${cx}" cy="${cy}" r="58" fill="none" stroke="${t.ringStroke}" stroke-width="1" stroke-dasharray="4 4"/>
  <circle class="radar" cx="${cx}" cy="${cy}" r="36" fill="none" stroke="${t.green}" stroke-width="1.5"/>
  ${trackSvg.join('')}
  <circle cx="${cx}" cy="${cy}" r="37" fill="${t.nodeCenter}" stroke="${t.green}" stroke-width="2.5"/>
  ${data.avatarDataUri
    ? `<image href="${data.avatarDataUri}" x="${cx - 34}" y="${cy - 34}" width="68" height="68" preserveAspectRatio="xMidYMid slice" clip-path="url(#metroAvatarClip)"/>`
    : `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="16" font-weight="800" fill="${t.text}">N1</text>`}
  <rect x="${cx - 36}" y="${cy + 28}" width="72" height="19" rx="9.5" fill="${t.nodeCenter}" stroke="${t.border}"/>
  <text x="${cx}" y="${cy + 41}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" fill="${t.text}">@n1n4u</text>
</svg>`;
}

// ------------------------------------------------------------
// 6. PROJECT CARD (custom logo from assets/logos/ or identicon fallback)
// ------------------------------------------------------------
function renderProjectCard(repo, t) {
  const lang = repo._displayLang || repo.language || 'Code';
  const color = LANG_COLORS[lang] || t.blue;
  const lines = wrapText(repo.description, 46, 2);
  const descSvg = lines
    .map((line, i) => `<text x="92" y="${54 + i * 17}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${t.subtext}">${esc(line)}</text>`)
    .join('');
  const dotX = 410 - lang.length * 7 - 12;

  let logoSvg;
  if (repo._logo) {
    const bgFill = repo._logo.isLightSvg ? '#18181b' : t.iconBg;
    logoSvg = `<rect width="55" height="55" rx="10" fill="${bgFill}" stroke="${t.border}" stroke-width="1"/>
      <image href="${repo._logo.dataUri}" x="8" y="8" width="39" height="39" preserveAspectRatio="xMidYMid meet"/>`;
  } else {
    logoSvg = identiconSvg(repo.name, color, t.iconBg);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="430" height="124" viewBox="0 0 430 124" role="img" aria-label="Project ${esc(repo.name)}">
  <rect x="0.5" y="0.5" width="429" height="123" rx="10" fill="none" stroke="${t.border}"/>
  <g transform="translate(20 34)">
    ${logoSvg}
  </g>
  <text x="92" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="15" font-weight="700" fill="${t.text}">${esc(repo.name)}</text>
  ${descSvg}
  <text x="92" y="104" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" fill="${t.green}">★ ${repo.stargazers_count}</text>
  <text x="144" y="104" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" fill="${t.muted}">⑂ ${repo.forks_count}</text>
  <circle cx="${dotX}" cy="100" r="4.5" fill="${color}"/>
  <text x="410" y="104" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="600" fill="${t.subtext}">${esc(lang)}</text>
</svg>`;
}

// ------------------------------------------------------------
// 7. ANIMATED LOGOS-ONLY TECH STACK SVG (pure inline vectors!)
//    Row 1: Backend | Database | Frontend
//    Row 2: Frameworks
//    Row 3: DevOps & Infra
//    Row 4: Core Skills
// ------------------------------------------------------------
function renderLogoRow(items, centerX, y, size, gap, iconsData, t, delayStart = 0) {
  const totalW = items.length * size + (items.length - 1) * gap;
  const startX = centerX - totalW / 2;
  return items.map((it, i) => {
    const x = startX + i * (size + gap);
    const delay = (delayStart + i * 0.14).toFixed(2);
    return `<g class="logo-item" style="animation-delay:${delay}s">
      ${inlineIcon(iconsData, it.slug, x, y, size, t, it.title)}
    </g>`;
  }).join('');
}

function renderSkillPills(skills, centerX, y, t) {
  const gap = 10;
  const widths = skills.map((s) => Math.round(24 + s.length * 6.9));
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (skills.length - 1);
  let x = centerX - totalW / 2;
  return skills.map((s, i) => {
    const w = widths[i];
    const px = x;
    x += w + gap;
    return `<rect x="${px.toFixed(1)}" y="${y}" width="${w}" height="26" rx="13" fill="none" stroke="${t.green}" stroke-opacity="0.5"/>
      <text x="${(px + w / 2).toFixed(1)}" y="${y + 17}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10.8" font-weight="600" fill="${t.text}">${esc(s)}</text>`;
  }).join('');
}

function renderTechStack(t, iconsData) {
  const colW = 266;
  const colGap = 13;
  const x1 = 28;
  const x2 = x1 + colW + colGap;
  const x3 = x2 + colW + colGap;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="310" viewBox="0 0 880 310" role="img" aria-label="Tech stack logos for ${USERNAME}">
  <style>
    @keyframes logoBob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3.5px); }
    }
    .logo-item { animation: logoBob 3.0s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .logo-item { animation: none; } }
  </style>
  <rect x="0.5" y="0.5" width="879" height="309" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="28" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; TECH STACK</text>

  <!-- Row 1: Backend | Database | Frontend -->
  <rect x="${x1}" y="46" width="${colW}" height="76" rx="8" fill="none" stroke="${t.border}"/>
  <text x="${x1 + colW / 2}" y="66" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" letter-spacing="1.2" fill="${t.orange}">BACKEND</text>
  ${renderLogoRow(STACK_LAYOUT.backend, x1 + colW / 2, 78, 28, 16, iconsData, t, 0)}

  <rect x="${x2}" y="46" width="${colW}" height="76" rx="8" fill="none" stroke="${t.border}"/>
  <text x="${x2 + colW / 2}" y="66" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" letter-spacing="1.2" fill="${t.green}">DATABASE</text>
  ${renderLogoRow(STACK_LAYOUT.database, x2 + colW / 2, 78, 28, 16, iconsData, t, 0.3)}

  <rect x="${x3}" y="46" width="${colW}" height="76" rx="8" fill="none" stroke="${t.border}"/>
  <text x="${x3 + colW / 2}" y="66" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" letter-spacing="1.2" fill="${t.blue}">FRONTEND</text>
  ${renderLogoRow(STACK_LAYOUT.frontend, x3 + colW / 2, 78, 28, 16, iconsData, t, 0.6)}

  <!-- Row 2: Frameworks -->
  <rect x="28" y="136" width="824" height="72" rx="8" fill="none" stroke="${t.border}"/>
  <text x="440" y="155" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" letter-spacing="1.2" fill="${t.blueBright}">FRAMEWORKS</text>
  ${renderLogoRow(STACK_LAYOUT.frameworks, 440, 167, 29, 32, iconsData, t, 0.2)}

  <!-- Row 3: DevOps & Infra -->
  <rect x="28" y="222" width="824" height="72" rx="8" fill="none" stroke="${t.border}"/>
  <text x="440" y="241" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" letter-spacing="1.2" fill="${t.purple}">DEVOPS &amp; INFRA</text>
  ${renderLogoRow(STACK_LAYOUT.devops, 440, 253, 29, 36, iconsData, t, 0.5)}
</svg>`;
}

// ------------------------------------------------------------
// 8. ACTIVITY HEATMAP & STREAK CARD (public + private note!)
// ------------------------------------------------------------
function renderActivity(data, t) {
  const { contribs, totalContribs, privateContribs, eventsCount, pushEventsCount, followers, totalStars } = data;
  const slice = contribs.days.slice(-182);
  const cols = Math.ceil(slice.length / 7);
  const cell = 11.5;
  const gap = 3.5;
  const startX = 28;
  const startY = 48;
  const cells = [];

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 7; r++) {
      const idx = c * 7 + r;
      if (idx >= slice.length) continue;
      const lvl = Math.min(4, Math.max(0, slice[idx].level));
      const x = startX + c * (cell + gap);
      const y = startY + r * (cell + gap);
      cells.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="2.5" fill="${t.heat[lvl]}"/>`);
    }
  }

  const contribSub = privateContribs > 0
    ? `${totalContribs} (${privateContribs} priv)`
    : `${totalContribs} total`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="172" viewBox="0 0 880 172" role="img" aria-label="GitHub activity heatmap for ${USERNAME}">
  <rect x="0.5" y="0.5" width="879" height="171" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="30" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; ACTIVITY</text>
  <text x="415" y="30" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" fill="${t.muted}">26 WEEKS · ${esc(contribSub.toUpperCase())}</text>
  ${cells.join('')}
  <line x1="444" y1="24" x2="444" y2="148" stroke="${t.divider}"/>

  <text x="472" y="48" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">CURRENT STREAK</text>
  <text x="472" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="${t.text}">${contribs.currentStreak} ${contribs.currentStreak === 1 ? 'day' : 'days'}</text>

  <text x="692" y="48" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">BEST STREAK</text>
  <text x="692" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="${t.text}">${contribs.bestStreak} ${contribs.bestStreak === 1 ? 'day' : 'days'}</text>

  <text x="472" y="112" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">RECENT FEED</text>
  <text x="472" y="136" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="${t.text}">${eventsCount} events · ${pushEventsCount} pushes</text>

  <text x="692" y="112" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">INTERACTIONS</text>
  <text x="692" y="136" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="${t.green}">${totalStars}★ · ${followers} followers</text>
</svg>`;
}

// ------------------------------------------------------------
// 9. FOOTER
// ------------------------------------------------------------
function renderFooter(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="72" viewBox="0 0 880 72" role="img" aria-label="@N1N4U footer">
  <rect x="0.5" y="0.5" width="879" height="71" rx="10" fill="none" stroke="${t.border}"/>
  <path fill="${t.green}" opacity="0.10" d="M0 40 C180 20 320 58 500 36 C660 18 760 50 880 32 L880 72 L0 72 Z">
    <animate attributeName="d" dur="9s" repeatCount="indefinite"
      values="M0 40 C180 20 320 58 500 36 C660 18 760 50 880 32 L880 72 L0 72 Z;
              M0 32 C180 54 320 22 500 42 C660 58 760 20 880 38 L880 72 L0 72 Z;
              M0 40 C180 20 320 58 500 36 C660 18 760 50 880 32 L880 72 L0 72 Z"/>
  </path>
  <text x="440" y="34" text-anchor="middle" font-family="'Consolas', 'Menlo', ui-monospace, monospace" font-size="14" font-weight="700" letter-spacing="2" fill="${t.text}">@N1N4U</text>
  <text x="440" y="53" text-anchor="middle" font-family="'Consolas', 'Menlo', ui-monospace, monospace" font-size="10.5" fill="${t.muted}">always learning · always building</text>
</svg>`;
}

async function gatherData() {
  const iconsData = JSON.parse(await fs.readFile(ICONS_PATH, 'utf8'));
  const user = await fetchJson(`https://api.github.com/users/${USERNAME}`);
  const reposAll = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`);
  const ownRepos = reposAll.filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase());

  const totalStars = ownRepos.reduce((acc, r) => acc + r.stargazers_count, 0);
  const totalForks = ownRepos.reduce((acc, r) => acc + r.forks_count, 0);

  const privateStats = await loadPrivateStats();
  const langBytes = { ...(privateStats.privateLangBytes || {}) };
  const hasPrivateLangs = Object.keys(privateStats.privateLangBytes || {}).length > 0;

  for (const r of ownRepos) {
    try {
      const l = await fetchJson(r.languages_url);
      r._langs = Object.entries(l).sort((a, b) => b[1] - a[1]).map(([k]) => k);
      for (const [k, v] of Object.entries(l)) {
        langBytes[k] = (langBytes[k] || 0) + v;
      }
    } catch {
      r._langs = r.language ? [r.language] : [];
    }
    // Apply privacy-safe language override (e.g., Hex -> hex-private langs)
    const override = privateStats.showcaseLangOverrides?.[r.name];
    if (override) {
      r._displayLang = override.primary;
      r._langs = override.langs;
    } else {
      r._displayLang = r.language;
    }
    r._logo = await resolveProjectLogo(r.name);
  }

  const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const topLangs = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => {
      const rawPct = (bytes / totalBytes) * 100;
      return { name, bytes, rawPct, pct: rawPct.toFixed(1), color: LANG_COLORS[name] || '#8b949e' };
    });

  const featuredRepos = [...ownRepos].sort((a, b) => {
    const ia = FEATURED_ORDER.indexOf(a.name);
    const ib = FEATURED_ORDER.indexOf(b.name);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    if (b.stargazers_count !== a.stargazers_count) return b.stargazers_count - a.stargazers_count;
    return b.pushed_at.localeCompare(a.pushed_at);
  });

  const topRepo = [...ownRepos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0] || {
    name: 'dcp',
    stargazers_count: 0,
  };

  let eventsCount = 0;
  let pushEventsCount = 0;
  try {
    const events = await fetchJson(`https://api.github.com/users/${USERNAME}/events/public?per_page=100`);
    eventsCount = events.length;
    pushEventsCount = events.filter((e) => e.type === 'PushEvent').length;
  } catch {
    // non-fatal
  }

  let avatarDataUri = null;
  try {
    avatarDataUri = await fetchDataUri(`${user.avatar_url}&s=240`);
  } catch {
    avatarDataUri = null;
  }

  const contribs = await fetchContributions(USERNAME);
  const totalContribs = Math.max(contribs.totalYear, privateStats.totalContribsGraphql || 0);
  const allTimeContribs = Math.max(totalContribs, privateStats.allTimeContribs || 0);

  return {
    user,
    privateRepos: privateStats.privateRepoCount,
    privateContribs: privateStats.privateContribs || 0,
    hasPrivateLangs,
    ownRepos,
    featuredRepos,
    topRepo,
    totalStars,
    totalForks,
    topLangs,
    allLangCount: Object.keys(langBytes).length,
    eventsCount,
    pushEventsCount,
    followers: user.followers,
    contribs,
    totalContribs,
    allTimeContribs,
    githubUptime: calcUptime(user.created_at),
    aliveUptime: calcUptime(BIRTHDAY),
    avatarDataUri,
    iconsData,
  };
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(LOGOS_DIR, { recursive: true });
  const data = await gatherData();
  const top4 = data.featuredRepos.slice(0, 4);

  for (const [mode, theme] of Object.entries(THEMES)) {
    await fs.writeFile(path.join(OUT_DIR, `hero-${mode}.svg`), renderHero(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `kpi-${mode}.svg`), renderKpiBar(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `languages-${mode}.svg`), renderLanguages(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `metro-${mode}.svg`), renderMetroMap(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `stack-${mode}.svg`), renderTechStack(theme, data.iconsData), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `activity-${mode}.svg`), renderActivity(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `footer-${mode}.svg`), renderFooter(theme), 'utf8');

    for (let i = 0; i < top4.length; i++) {
      await fs.writeFile(path.join(OUT_DIR, `project-${i + 1}-${mode}.svg`), renderProjectCard(top4[i], theme), 'utf8');
    }
    for (let i = 0; i < SOCIALS.length; i++) {
      const s = SOCIALS[i];
      await fs.writeFile(
        path.join(OUT_DIR, `social-${s.slug}-${mode}.svg`),
        renderSocialIcon(s, i, data.iconsData, theme),
        'utf8'
      );
    }
  }

  console.log(`Generated ${Object.keys(THEMES).length * (7 + top4.length + SOCIALS.length)} SVGs in ${OUT_DIR}`);
  console.log(`Repos: ${data.user.public_repos} public / ${data.privateRepos ?? 'N/A'} private | Stars: ${data.totalStars} | Forks: ${data.totalForks} | Contribs: ${data.totalContribs} | Streak: ${data.contribs.currentStreak}/${data.contribs.bestStreak}d`);
  console.log(`Private langs included: ${data.hasPrivateLangs} | Total langs: ${data.allLangCount} | Top 3: ${data.topLangs.slice(0, 3).map((l) => `${l.name} ${l.pct}%`).join(', ')}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
