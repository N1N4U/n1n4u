#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.GITHUB_USERNAME || 'N1N4U';
const DISPLAY_NAME = 'Nandu';
const LOCATION = 'Venjaramoodu · IST';
const EMAIL = 'nandujith4@gmail.com';
const TOKEN = process.env.GITHUB_TOKEN || '';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets');

// Transparent canvases with clean GitHub-native grey borders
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
    rose: '#f778ba',
    heat: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
    nodeCenter: '#0d1117',
    ringStroke: '#30363d',
    packet: '#ffffff',
    iconBg: '#161b22',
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
    rose: '#bf3989',
    heat: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
    nodeCenter: '#ffffff',
    ringStroke: '#d0d7de',
    packet: '#1f2328',
    iconBg: '#f6f8fa',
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
  Java: '#b07219',
  PowerShell: '#012456',
  'Inno Setup': '#264b99',
  Batchfile: '#c1f12e',
};

const FEATURED_ORDER = ['dcp', 'AIDE', 't3pro', 'Hex'];

// Clean classic monochrome ASCII art for the left side of the neofetch card
const ASCII_ART = [
  '           .::---::.           ',
  '        .:-=+*###*+=-:.        ',
  '      .-+*#%@@@@@@@%#*+-.      ',
  '     -+*%@@@#+=--=+#@@@%*+-    ',
  '    =*#@@%+-  ....  -+%@@#*=   ',
  '   =*#@@*:  :+####+:  :*@@#*=  ',
  '  .+*%@#:  =%@@@@@@%=  :#@%*+. ',
  '  :+*%@+  :#@@+  +@@#:  +@%*+: ',
  '  :+*%@+  :#@@=  =@@#:  +@%*+: ',
  '  .+*%@#:  =%@@@@@@%=  :#@%*+. ',
  '   =*#@@*:  :+####+:  :*@@#*=  ',
  '    =*#@@%+-  ....  -+%@@#*=   ',
  '     -+*%@@@#+=--=+#@@@%*+-    ',
  '      .-+*#%@@@@@@@%#*+-.      ',
  '    .::---==+*###*+==---::.    ',
  '  .-+*%@@@@@@@@@@@@@@@@@%*+-.  ',
  ' :+*%@@%#*+==-----==+*#%@@%*+: ',
  ' +%@@%+-   _ _ _   _   -+%@@%+ ',
  '.*@@#:    | \\ | | | |    :#@@*.',
  '.#@@-     |  \\| | | |     -@@#.',
  '.%@@-     | |\\  | | |     -@@%.',
  '.#@@+     |_| \\_| |_|     +@@#.',
  ' :%@@*-.               .-*@@%: ',
  '  :+%@@%#*+==-----==+*#%@@%+:  ',
  '    .-=+**###%%%%%###**+=-.    ',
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

function calcUptime(createdAtIso) {
  const start = new Date(createdAtIso);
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

function dots(label, value, width = 54) {
  const count = Math.max(2, width - label.length - String(value).length - 3);
  return '.'.repeat(count);
}

// ------------------------------------------------------------
// 1. HERO NEOFETCH CARD (Clean, raw, MeatRollBoomin-inspired)
// ------------------------------------------------------------
function renderHero(data, t) {
  const { user, totalStars, totalForks, topRepo, topLangs, contribs, uptime, eventsCount } = data;
  const topLangStr = topLangs.slice(0, 3).map((l) => `${l.name} ${Math.round(l.rawPct)}%`).join(', ');
  const topRepoStr = `${topRepo.name} (${topRepo.stargazers_count} ★)`;

  const asciiLines = ASCII_ART.map(
    (line, i) =>
      `<text x="34" y="${(82 + i * 11.4).toFixed(1)}" fill="${t.text}" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="10.2" opacity="0.92">${esc(line)}</text>`
  ).join('\n  ');

  // Block sparkline at the bottom (exact neofetch/MeatRollBoomin style)
  const sparkDays = contribs.days.slice(-26 * 7);
  const blockChars = [' ', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
  const sparkCols = 26;
  const bucket = [];
  for (let i = 0; i < sparkCols; i++) {
    const slice = sparkDays.slice(i * 7, (i + 1) * 7);
    const sum = slice.reduce((acc, d) => acc + d.level, 0);
    const ratio = sum / Math.max(1, slice.length * 4);
    const idx = ratio === 0 ? 0 : Math.min(7, Math.max(1, Math.round(ratio * 7)));
    bucket.push(blockChars[idx]);
  }
  const sparkline = bucket.join(' ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="420" viewBox="0 0 880 420" role="img" aria-label="Neofetch GitHub profile card for ${USERNAME}">
  <rect x="0.5" y="0.5" width="879" height="419" rx="8" fill="none" stroke="${t.border}"/>
  ${asciiLines}
  <text x="292" y="46" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> ${USERNAME}@github </tspan><tspan fill="${t.divider}">─────────────────────────────────────────────</tspan></text>
  <text x="292" y="68" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Uptime: </tspan><tspan fill="${t.leader}">${dots('Uptime', uptime, 54)}</tspan><tspan fill="${t.text}"> ${esc(uptime)}</tspan></text>
  <text x="292" y="90" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Location: </tspan><tspan fill="${t.leader}">${dots('Location', LOCATION, 54)}</tspan><tspan fill="${t.text}"> ${esc(LOCATION)}</tspan></text>
  <text x="292" y="112" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Languages: </tspan><tspan fill="${t.leader}">${dots('Languages', topLangStr, 54)}</tspan><tspan fill="${t.text}"> ${esc(topLangStr)}</tspan></text>

  <text x="292" y="150" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> Contact </tspan><tspan fill="${t.divider}">───────────────────────────────────────────────────</tspan></text>
  <text x="292" y="172" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Email: </tspan><tspan fill="${t.leader}">${dots('Email', EMAIL, 54)}</tspan><tspan fill="${t.text}"> ${esc(EMAIL)}</tspan></text>
  <text x="292" y="194" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. GitHub: </tspan><tspan fill="${t.leader}">${dots('GitHub', `github.com/${USERNAME}`, 54)}</tspan><tspan fill="${t.text}"> github.com/${USERNAME}</tspan></text>

  <text x="292" y="232" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> GitHub Stats </tspan><tspan fill="${t.divider}">──────────────────────────────────────────────</tspan></text>
  <text x="292" y="254" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Repos: </tspan><tspan fill="${t.leader}">${dots('Repos', user.public_repos, 24)}</tspan><tspan fill="${t.blueBright}"> ${user.public_repos}</tspan><tspan fill="${t.divider}"> | </tspan><tspan fill="${t.orange}">. Stars: </tspan><tspan fill="${t.leader}">${dots('Stars', totalStars, 26)}</tspan><tspan fill="${t.blueBright}"> ${totalStars}</tspan></text>
  <text x="292" y="276" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Forks: </tspan><tspan fill="${t.leader}">${dots('Forks', totalForks, 24)}</tspan><tspan fill="${t.blueBright}"> ${totalForks}</tspan><tspan fill="${t.divider}"> | </tspan><tspan fill="${t.orange}">. Followers: </tspan><tspan fill="${t.leader}">${dots('Followers', user.followers, 26)}</tspan><tspan fill="${t.blueBright}"> ${user.followers}</tspan></text>
  <text x="292" y="298" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Top repo: </tspan><tspan fill="${t.leader}">${dots('Top repo', topRepoStr, 54)}</tspan><tspan fill="${t.text}"> ${esc(topRepoStr)}</tspan></text>

  <text x="292" y="336" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.divider}">─</tspan><tspan fill="${t.blue}"> Last 12 Months </tspan><tspan fill="${t.divider}">────────────────────────────────────────────</tspan></text>
  <text x="292" y="358" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.orange}">. Contribs: </tspan><tspan fill="${t.leader}">${dots('Contribs', contribs.totalYear, 24)}</tspan><tspan fill="${t.blueBright}"> ${contribs.totalYear}</tspan><tspan fill="${t.divider}"> | </tspan><tspan fill="${t.orange}">. Events: </tspan><tspan fill="${t.leader}">${dots('Events', eventsCount, 26)}</tspan><tspan fill="${t.blueBright}"> ${eventsCount}</tspan></text>
  <text x="292" y="388" font-family="'Consolas', 'Menlo', 'DejaVu Sans Mono', ui-monospace, monospace" xml:space="preserve" font-size="15"><tspan fill="${t.green}">${esc(sparkline)}</tspan></text>
</svg>`;
}

// ------------------------------------------------------------
// 2. KPI BAR (transparent + crisp grey border)
// ------------------------------------------------------------
function renderKpiBar(data, t) {
  const items = [
    { value: data.contribs.totalYear.toLocaleString('en-US'), label: 'CONTRIBUTIONS (1Y)' },
    { value: String(data.user.public_repos), label: 'PUBLIC REPOS' },
    { value: String(data.totalStars), label: 'TOTAL STARS' },
    { value: `${data.contribs.bestStreak}D`, label: 'BEST STREAK' },
  ];
  const colW = 220;
  const cells = items.map((it, i) => {
    const x = i * colW + 32;
    const divider = i > 0 ? `<line x1="${i * colW}" y1="22" x2="${i * colW}" y2="70" stroke="${t.divider}"/>` : '';
    return `${divider}
    <text x="${x}" y="42" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="25" font-weight="700" fill="${t.text}">${esc(it.value)}</text>
    <text x="${x}" y="64" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10.5" letter-spacing="1.1" fill="${t.muted}">${esc(it.label)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="90" viewBox="0 0 880 90" role="img" aria-label="GitHub profile KPI summary">
  <rect x="0.5" y="0.5" width="879" height="89" rx="10" fill="none" stroke="${t.border}"/>
  ${cells.join('')}
</svg>`;
}

// ------------------------------------------------------------
// 3. STANDALONE LANGUAGES CARD (transparent + grey border)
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="126" viewBox="0 0 880 126" role="img" aria-label="Top languages verified from repositories">
  <defs>
    <clipPath id="langBarClip"><rect x="28" y="48" width="${barWidth}" height="10" rx="5"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="879" height="125" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="30" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; LANGUAGES</text>
  <text x="852" y="30" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10.5" fill="${t.muted}">${data.allLangCount} DETECTED · VERIFIED FROM REPOS</text>
  <rect x="28" y="48" width="${barWidth}" height="10" rx="5" fill="${t.heat[0]}"/>
  <g clip-path="url(#langBarClip)">${barSegments.join('')}</g>
  ${legendItems.join('')}
</svg>`;
}

// ------------------------------------------------------------
// 4. PROJECT METRO & CONSTELLATION MAP (transparent + grey border)
// ------------------------------------------------------------
function renderMetroMap(data, t) {
  const repos = data.featuredRepos.slice(0, 5);
  const cx = 440;
  const cy = 148;

  const routes = [
    { repo: repos[0], y: 60, color: LANG_COLORS[repos[0]?.language] || '#dea584', d: `M 152 60 L 310 60 L 404 ${cy - 14} L ${cx} ${cy}`, out: `M ${cx} ${cy} L 496 ${cy - 14} L 570 60 L 764 60`, dur: '3.2s' },
    { repo: repos[1], y: 118, color: LANG_COLORS[repos[1]?.language] || '#00add8', d: `M 152 118 L 320 118 L 392 ${cy - 4} L ${cx} ${cy}`, out: `M ${cx} ${cy} L 502 ${cy - 4} L 560 118 L 764 118`, dur: '3.9s' },
    { repo: repos[2], y: 178, color: LANG_COLORS[repos[2]?.language] || '#3178c6', d: `M 152 178 L 320 178 L 392 ${cy + 4} L ${cx} ${cy}`, out: `M ${cx} ${cy} L 502 ${cy + 4} L 560 178 L 764 178`, dur: '4.4s' },
    { repo: repos[3], y: 236, color: LANG_COLORS[repos[3]?.language] || '#89e051', d: `M 152 236 L 310 236 L 404 ${cy + 14} L ${cx} ${cy}`, out: `M ${cx} ${cy} L 496 ${cy + 14} L 570 236 L 764 236`, dur: '3.6s' },
  ].filter((r) => r.repo);

  const trackSvg = routes.map((r, i) => {
    const langLabel = (r.repo.language || 'Code').toUpperCase();
    const stopX = 248;
    const stopY = r.y;
    const tagW = Math.max(76, langLabel.length * 7.8 + 20);
    const orbitAngle = [-52, 52, -128, 128][i] || 0;
    const orbR = 64 + (r.repo.stargazers_count > 0 ? 4 : 0);
    const ox = cx + Math.cos((orbitAngle * Math.PI) / 180) * orbR;
    const oy = cy + Math.sin((orbitAngle * Math.PI) / 180) * orbR;
    const dotR = Math.min(10, 5.5 + r.repo.stargazers_count * 0.9);
    const metricText = r.repo.forks_count > 0
      ? `★ ${r.repo.stargazers_count} · ⑂ ${r.repo.forks_count}`
      : `★ ${r.repo.stargazers_count}`;
    return `
      <path d="${r.d}" fill="none" stroke="${r.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
      <path d="${r.out}" fill="none" stroke="${r.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>
      <circle r="4.5" fill="${t.packet}" stroke="${r.color}" stroke-width="2">
        <animateMotion dur="${r.dur}" repeatCount="indefinite" path="${r.d}"/>
      </circle>
      <circle r="4" fill="${t.packet}" stroke="${r.color}" stroke-width="1.8" opacity="0">
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.95;1" dur="${r.dur}" begin="${(i * 0.6).toFixed(1)}s" repeatCount="indefinite"/>
        <animateMotion dur="${r.dur}" begin="${(i * 0.6).toFixed(1)}s" repeatCount="indefinite" path="${r.out}"/>
      </circle>
      <rect x="28" y="${r.y - 12}" width="${tagW}" height="24" rx="12" fill="${r.color}"/>
      <text x="${28 + tagW / 2}" y="${r.y + 4}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="9.5" font-weight="800" fill="#0d1117">${esc(langLabel)}</text>
      <circle cx="${stopX}" cy="${stopY}" r="7" fill="${t.nodeCenter}" stroke="${r.color}" stroke-width="3"/>
      <text x="${stopX}" y="${stopY - 13}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" fill="${t.text}">${esc(r.repo.name)}</text>
      <text x="850" y="${r.y + 4}" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10.5" font-weight="700" fill="${r.color}">${metricText}</text>
      <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${dotR.toFixed(1)}" fill="${r.color}" opacity="0.24"/>
      <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${(dotR * 0.48).toFixed(1)}" fill="${r.color}"/>`;
  });

  const fifth = repos[4];
  const fifthSvg = fifth ? `
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="254" stroke="${t.rose}" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.6"/>
    <circle cx="${cx}" cy="254" r="6" fill="${t.rose}" opacity="0.85"/>
    <text x="${cx + 14}" y="258" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" fill="${t.muted}">${esc(fifth.name)} · ${esc(fifth.language || 'Code')}</text>` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="288" viewBox="0 0 880 288" role="img" aria-label="Commit metro and constellation map for ${USERNAME}">
  <style>
    @keyframes pulseRing { 0% { r: 36; opacity: 0.55; } 100% { r: 78; opacity: 0; } }
    .radar { animation: pulseRing 3.4s ease-out infinite; }
    @media (prefers-reduced-motion: reduce) { .radar { animation: none; opacity: 0.15; } }
  </style>
  <rect x="0.5" y="0.5" width="879" height="287" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="28" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; PROJECT METRO &amp; CONSTELLATION</text>
  <text x="852" y="28" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" fill="${t.muted}">ONE LINE PER LANGUAGE · LIVE REPOS</text>
  <circle cx="${cx}" cy="${cy}" r="64" fill="none" stroke="${t.ringStroke}" stroke-width="1" stroke-dasharray="4 4"/>
  <circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${t.ringStroke}" stroke-width="1" opacity="0.55"/>
  <circle class="radar" cx="${cx}" cy="${cy}" r="36" fill="none" stroke="${t.green}" stroke-width="1.5"/>
  ${trackSvg.join('')}
  ${fifthSvg}
  <circle cx="${cx}" cy="${cy}" r="38" fill="${t.nodeCenter}" stroke="${t.green}" stroke-width="2.5"/>
  <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="16" font-weight="800" fill="${t.text}">N1</text>
  <rect x="${cx - 38}" y="${cy + 26}" width="76" height="20" rx="10" fill="${t.nodeCenter}" stroke="${t.border}"/>
  <text x="${cx}" y="${cy + 40}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" font-weight="700" fill="${t.text}">@n1n4u</text>
</svg>`;
}

// ------------------------------------------------------------
// 5. PROJECT CARD (transparent + grey border, GitFolio style)
// ------------------------------------------------------------
function renderProjectCard(repo, t) {
  const lang = repo.language || 'Code';
  const color = LANG_COLORS[lang] || t.blue;
  const lines = wrapText(repo.description, 46, 2);
  const descSvg = lines
    .map((line, i) => `<text x="92" y="${54 + i * 17}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${t.subtext}">${esc(line)}</text>`)
    .join('');
  const dotX = 410 - lang.length * 7 - 12;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="430" height="124" viewBox="0 0 430 124" role="img" aria-label="Project ${esc(repo.name)}">
  <rect x="0.5" y="0.5" width="429" height="123" rx="10" fill="none" stroke="${t.border}"/>
  <g transform="translate(20 34)">
    ${identiconSvg(repo.name, color, t.iconBg)}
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
// 6. ACTIVITY HEATMAP & STREAK CARD (transparent + grey border)
// ------------------------------------------------------------
function renderActivity(data, t) {
  const { contribs, eventsCount, pushEventsCount, followers, totalStars } = data;
  const slice = contribs.days.slice(-182);
  const cols = Math.ceil(slice.length / 7);
  const cell = 13;
  const gap = 4;
  const startX = 28;
  const startY = 46;
  const cells = [];

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 7; r++) {
      const idx = c * 7 + r;
      if (idx >= slice.length) continue;
      const lvl = Math.min(4, Math.max(0, slice[idx].level));
      const x = startX + c * (cell + gap);
      const y = startY + r * (cell + gap);
      cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.8" fill="${t.heat[lvl]}"/>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="178" viewBox="0 0 880 178" role="img" aria-label="GitHub activity heatmap for ${USERNAME}">
  <rect x="0.5" y="0.5" width="879" height="177" rx="10" fill="none" stroke="${t.border}"/>
  <text x="28" y="30" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.green}">&gt; ACTIVITY</text>
  <text x="466" y="30" text-anchor="end" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" fill="${t.muted}">LAST 26 WEEKS · LIVE</text>
  ${cells.join('')}
  <line x1="496" y1="24" x2="496" y2="154" stroke="${t.divider}"/>

  <text x="524" y="48" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">CURRENT STREAK</text>
  <text x="524" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="${t.text}">${contribs.currentStreak} ${contribs.currentStreak === 1 ? 'day' : 'days'}</text>

  <text x="706" y="48" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">BEST STREAK</text>
  <text x="706" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="${t.text}">${contribs.bestStreak} ${contribs.bestStreak === 1 ? 'day' : 'days'}</text>

  <text x="524" y="114" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">RECENT FEED</text>
  <text x="524" y="138" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="17" font-weight="700" fill="${t.text}">${eventsCount} events · ${pushEventsCount} pushes</text>

  <text x="706" y="114" font-family="ui-monospace, 'SFMono-Regular', Consolas, monospace" font-size="10" letter-spacing="1" fill="${t.muted}">INTERACTIONS</text>
  <text x="706" y="138" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="17" font-weight="700" fill="${t.green}">${totalStars}★ · ${followers} followers</text>
</svg>`;
}

// ------------------------------------------------------------
// 7. FOOTER (transparent + grey border, subtle wave)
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
  const user = await fetchJson(`https://api.github.com/users/${USERNAME}`);
  const reposAll = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`);
  const ownRepos = reposAll.filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase());

  const totalStars = ownRepos.reduce((acc, r) => acc + r.stargazers_count, 0);
  const totalForks = ownRepos.reduce((acc, r) => acc + r.forks_count, 0);

  const langBytes = {};
  for (const r of ownRepos) {
    try {
      const l = await fetchJson(r.languages_url);
      for (const [k, v] of Object.entries(l)) {
        langBytes[k] = (langBytes[k] || 0) + v;
      }
    } catch {
      // ignore individual language lookup failure
    }
  }
  const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const topLangs = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => {
      const rawPct = (bytes / totalBytes) * 100;
      return {
        name,
        bytes,
        rawPct,
        pct: rawPct.toFixed(1),
        color: LANG_COLORS[name] || '#8b949e',
      };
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

  const contribs = await fetchContributions(USERNAME);

  return {
    user,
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
    uptime: calcUptime(user.created_at),
  };
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const data = await gatherData();
  const top4 = data.featuredRepos.slice(0, 4);

  for (const [mode, theme] of Object.entries(THEMES)) {
    await fs.writeFile(path.join(OUT_DIR, `hero-${mode}.svg`), renderHero(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `kpi-${mode}.svg`), renderKpiBar(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `languages-${mode}.svg`), renderLanguages(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `metro-${mode}.svg`), renderMetroMap(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `activity-${mode}.svg`), renderActivity(data, theme), 'utf8');
    await fs.writeFile(path.join(OUT_DIR, `footer-${mode}.svg`), renderFooter(theme), 'utf8');

    for (let i = 0; i < top4.length; i++) {
      await fs.writeFile(path.join(OUT_DIR, `project-${i + 1}-${mode}.svg`), renderProjectCard(top4[i], theme), 'utf8');
    }
  }

  // Clean up deprecated SVGs if present
  for (const old of ['tagline-dark.svg', 'tagline-light.svg', 'stack-dark.svg', 'stack-light.svg']) {
    await fs.rm(path.join(OUT_DIR, old), { force: true });
  }

  console.log(`Generated ${Object.keys(THEMES).length * (6 + top4.length)} SVGs in ${OUT_DIR}`);
  console.log(`Repos: ${data.user.public_repos} | Stars: ${data.totalStars} | Forks: ${data.totalForks} | Contribs (1Y): ${data.contribs.totalYear} | Streak: ${data.contribs.currentStreak}/${data.contribs.bestStreak}d`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
