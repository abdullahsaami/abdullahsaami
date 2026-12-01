import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TOKEN = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('GITHUB_TOKEN is required');
  process.exit(1);
}

const LOGIN = 'abdullahsaami';
const ROOT = process.cwd();
const ASSETS = join(ROOT, 'assets');

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  'Content-Type': 'application/json',
  'User-Agent': 'abdullahsaami-profile-telemetry',
  Accept: 'application/vnd.github+json',
};

const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

async function graphql(query, variables = {}) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json();
  if (!response.ok || json.errors) {
    throw new Error(`GraphQL failed: ${JSON.stringify(json.errors ?? json)}`);
  }
  return json.data;
}

const query = `
  query($login: String!) {
    user(login: $login) {
      name
      login
      bio
      location
      websiteUrl
      followers { totalCount }
      following { totalCount }
      publicRepos: repositories(first: 100, ownerAffiliations: [OWNER], privacy: PUBLIC) {
        nodes {
          name
          stargazerCount
          isFork
          languages(first: 10) { edges { size node { name color } } }
        }
      }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }
`;

const data = (await graphql(query, { login: LOGIN })).user;

let privateCount = '—';
try {
  const privateData = await graphql(
    `query($login: String!) { user(login: $login) { privateRepos: repositories(first: 1, privacy: PRIVATE, ownerAffiliations: [OWNER]) { totalCount } } }`,
    { login: LOGIN }
  );
  privateCount = String(privateData.user.privateRepos.totalCount);
} catch {
  // A repository-scoped token cannot see private repos outside this repo.
}
const days = data.contributionsCollection.contributionCalendar.weeks.flatMap(
  (week) => week.contributionDays
);
const total = data.contributionsCollection.contributionCalendar.totalContributions;

let longest = 0;
let current = 0;
let run = 0;
for (const day of days) {
  if (day.contributionCount > 0) {
    run += 1;
    longest = Math.max(longest, run);
  } else {
    run = 0;
  }
}
current = run;

// The calendar ends on the current Saturday, so walk forward from the last
// active day to avoid counting trailing empty days as a broken streak.
const reversed = [...days].reverse();
const firstActive = reversed.find((day) => day.contributionCount > 0);
const today = new Date();
const daysSinceActive = firstActive
  ? Math.floor((today.getTime() - new Date(`${firstActive.date}T00:00:00Z`).getTime()) / 86400000)
  : 999;
if (daysSinceActive > 1) current = 0;

const activeDays = days.filter((day) => day.contributionCount > 0).length;
const repos = data.publicRepos.nodes;
const forks = repos.filter((repo) => repo.isFork).length;
const originals = repos.filter((repo) => !repo.isFork);
const stars = repos.reduce((sum, repo) => sum + repo.stargazerCount, 0);

const languageMap = new Map();
for (const repo of originals) {
  for (const edge of repo.languages.edges) {
    const name = edge.node.name;
    const entry = languageMap.get(name) ?? { size: 0, color: edge.node.color };
    entry.size += edge.size;
    languageMap.set(name, entry);
  }
}
const languages = [...languageMap.entries()]
  .map(([name, value]) => ({ name, ...value }))
  .sort((a, b) => b.size - a.size)
  .slice(0, 5);
const languageTotal = languages.reduce((sum, lang) => sum + lang.size, 0) || 1;

const stamp = new Date().toISOString().slice(0, 10);
const shortDate = new Date().toLocaleDateString('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

const MONO = "Consolas, 'SFMono-Regular', monospace";
const BG = '#0b1220';
const BAR = '#111c2e';
const STROKE = '#223049';
const TEXT = '#eef0f5';
const TEXT2 = '#a3a9b8';
const TEXT3 = '#7a8296';
const ACCENT = '#5ad1d8';
const POSITIVE = '#4cc38a';

function sparkline(points, width, height, x, y) {
  const max = Math.max(1, ...points);
  const step = width / Math.max(1, points.length - 1);
  const coords = points.map((value, index) => {
    const px = x + index * step;
    const py = y + height - (value / max) * height;
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  });
  const area = `${x},${y + height} ${coords.join(' ')} ${(x + width).toFixed(1)},${y + height}`;
  const last = coords[coords.length - 1]?.split(',') ?? [`${x}`, `${y + height}`];
  return `
    <polygon points="${area}" fill="rgba(90,209,216,0.08)"/>
    <polyline points="${coords.join(' ')}" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1000" stroke-dashoffset="1000">
      <animate attributeName="stroke-dashoffset" from="1000" to="0" dur="2.4s" fill="freeze"/>
    </polyline>
    <circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="${ACCENT}"/>
  `;
}

const recent = days.slice(-35).map((day) => day.contributionCount);

const banner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 300" width="960" height="300" role="img" aria-label="Live GitHub telemetry banner for Abdullah Saami">
  <rect x="0.5" y="0.5" width="959" height="299" rx="16" fill="${BG}" stroke="${STROKE}"/>
  <style>
    @media (max-width: 600px) {
      text { font-size: 1.5em; }
    }
  </style>
  <g font-weight="700">

  <g stroke="rgba(238,240,245,0.04)" stroke-width="1">
    ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 60 + 28}" y1="45" x2="${i * 60 + 28}" y2="224"/>`).join('\n    ')}
    ${Array.from({ length: 5 }, (_, i) => `<line x1="28" y1="${i * 44 + 46}" x2="932" y2="${i * 44 + 46}"/>`).join('\n    ')}
  </g>
  <rect x="-320" y="45" width="240" height="179" fill="rgba(90,209,216,0.05)">
    <animateTransform attributeName="transform" type="translate" from="0 0" to="1280 0" dur="9s" repeatCount="indefinite"/>
  </rect>

  <rect x="1" y="1" width="958" height="44" rx="16" fill="${BAR}"/>
  <rect x="1" y="29" width="958" height="16" fill="${BAR}"/>
  <line x1="1" y1="45.5" x2="959" y2="45.5" stroke="${STROKE}"/>
  <circle cx="26" cy="23" r="6" fill="#ff5f57"/>
  <circle cx="48" cy="23" r="6" fill="#febc2e"/>
  <circle cx="70" cy="23" r="6" fill="#28c840"/>
  <text x="96" y="28" fill="${TEXT3}" font-family="${MONO}" font-size="13">abdullahsaami@github: ~/live-telemetry</text>
  <circle cx="790" cy="19" r="4" fill="${POSITIVE}">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite"/>
  </circle>
  <text x="805" y="28" fill="${TEXT3}" font-family="${MONO}" font-size="12">LIVE · ${esc(shortDate)}</text>

  <g font-family="${MONO}">
    <text x="30" y="92" fill="${ACCENT}" font-size="16">$ whoami</text>
    <text x="150" y="94" fill="${TEXT}" font-size="28" font-weight="500">${esc(data.name ?? LOGIN)}</text>
    <line x1="150" y1="100" x2="430" y2="100" stroke="${ACCENT}" stroke-width="1" opacity="0.35"/>
    <text x="30" y="130" fill="${ACCENT}" font-size="16">$ role</text>
    <text x="150" y="130" fill="${TEXT2}" font-size="16">Aspiring Director of Operations · AI-assisted Full Stack Developer</text>
    <text x="30" y="164" fill="${ACCENT}" font-size="16">$ locate</text>
    <text x="150" y="164" fill="${TEXT2}" font-size="16">${esc(data.location ?? 'India')} · building on the web</text>
    <text x="30" y="198" fill="${ACCENT}" font-size="16">$ signal</text>
    <text x="150" y="198" fill="${TEXT3}" font-size="14">contribution telemetry · refreshed automatically</text>
  </g>

  <rect x="690" y="62" width="240" height="126" rx="12" fill="#0f1929" stroke="${STROKE}"/>
  <text x="710" y="86" fill="${TEXT3}" font-family="${MONO}" font-size="11">CONTRIBUTION SIGNAL / 35D</text>
  ${sparkline(recent, 200, 52, 710, 100)}
  <text x="710" y="176" fill="${TEXT3}" font-family="${MONO}" font-size="11">${esc(String(total))} total</text>
  <text x="790" y="176" fill="${TEXT3}" font-family="${MONO}" font-size="11">${esc(String(current))}d streak</text>
  <text x="866" y="176" fill="${TEXT3}" font-family="${MONO}" font-size="11">${esc(String(repos.length))} repos</text>

  <line x1="30" y1="230.5" x2="930" y2="230.5" stroke="${STROKE}"/>
  <text x="30" y="256" fill="${TEXT3}" font-family="${MONO}" font-size="14">commits ${esc(String(total))}</text>
  <text x="150" y="256" fill="${TEXT3}" font-family="${MONO}" font-size="14">active ${esc(String(activeDays))}d</text>
  <text x="270" y="256" fill="${TEXT3}" font-family="${MONO}" font-size="14">public ${esc(String(repos.length))}</text>
  <text x="388" y="256" fill="${TEXT3}" font-family="${MONO}" font-size="14">private ${esc(privateCount)}</text>
  <text x="510" y="256" fill="${TEXT3}" font-family="${MONO}" font-size="14">stars ${esc(String(stars))}</text>
  <text x="620" y="256" fill="${TEXT3}" font-family="${MONO}" font-size="14">followers ${esc(String(data.followers.totalCount))}</text>
  <text x="760" y="256" fill="${ACCENT}" font-family="${MONO}" font-size="14">updated ${esc(stamp)}</text>
  </g>
</svg>
`;

const cells = [];
const x0 = 58;
const y0 = 52;
const pitch = 15;
const weeks = data.contributionsCollection.contributionCalendar.weeks;
let previousMonth = -1;
for (let w = 0; w < weeks.length; w += 1) {
  const weekDays = weeks[w].contributionDays;
  const first = new Date(`${weekDays[0].date}T00:00:00Z`);
  if (first.getUTCMonth() !== previousMonth) {
    previousMonth = first.getUTCMonth();
    cells.push(`<text x="${x0 + w * pitch}" y="44" fill="${TEXT3}" font-family="${MONO}" font-size="10">${first.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })}</text>`);
  }
  for (let r = 0; r < weekDays.length; r += 1) {
    const count = weekDays[r].contributionCount;
    const color = count === 0 ? '#151d2b'
      : count <= 1 ? '#1c3a2c'
      : count <= 2 ? '#1f5c3a'
      : count <= 3 ? '#238636'
      : '#3fb950';
    cells.push(`<rect x="${x0 + w * pitch}" y="${y0 + r * pitch}" width="12" height="12" rx="3" fill="${color}"/>`);
  }
}
const legend = ['#151d2b', '#1c3a2c', '#1f5c3a', '#238636', '#3fb950'];
const heatmap = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 180" width="900" height="180" role="img" aria-label="Live contribution heatmap for Abdullah Saami">
  <rect x="0.5" y="0.5" width="899" height="179" rx="14" fill="${BG}" stroke="${STROKE}"/>
  <text x="20" y="24" fill="${TEXT2}" font-family="${MONO}" font-size="11">~/contributions --heatmap --live</text>
  <text x="880" y="24" text-anchor="end" fill="${TEXT3}" font-family="${MONO}" font-size="10">${esc(String(total))} contributions · ${esc(stamp)}</text>
  <g fill="${TEXT3}" font-family="${MONO}" font-size="9">
    <text x="20" y="77">Mon</text>
    <text x="20" y="107">Wed</text>
    <text x="20" y="137">Fri</text>
  </g>
  ${cells.join('\n  ')}
  <g font-family="${MONO}" font-size="10" fill="${TEXT3}">
    <text x="690" y="170">Less</text>
    ${legend.map((color, index) => `<rect x="${730 + index * 18}" y="161" width="11" height="11" rx="3" fill="${color}"/>`).join('\n    ')}
    <text x="828" y="170">More</text>
  </g>
</svg>
`;

const statsCells = [
  [String(total), 'contributions', `active ${activeDays}d`],
  [String(repos.length), 'public repos', `${originals.length} built / ${forks} fork`],
  [privateCount, 'private repos', 'account wide'],
  [String(stars), 'stars earned', `across ${repos.filter((r) => r.stargazerCount > 0).length} repos`],
  [String(current), 'day streak', 'live'],
  [String(longest), 'longest streak', `${activeDays} active days`],
];
const centers = [77, 230, 383, 537, 690, 843];
const accents = [ACCENT, '#5ad1d8', '#d9a441', '#4cc38a', '#a3a9b8', TEXT];
const stats = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 170" width="920" height="170" role="img" aria-label="Live GitHub statistics for Abdullah Saami">
  <rect x="0.5" y="0.5" width="919" height="169" rx="14" fill="${BG}" stroke="${STROKE}"/>
  <rect x="1" y="1" width="918" height="39" rx="14" fill="${BAR}"/>
  <rect x="1" y="26" width="918" height="14" fill="${BAR}"/>
  <line x1="1" y1="40.5" x2="919" y2="40.5" stroke="${STROKE}"/>
  <text x="24" y="26" fill="${TEXT2}" font-family="${MONO}" font-size="12">~/stats --live</text>
  <text x="896" y="26" text-anchor="end" fill="${TEXT3}" font-family="${MONO}" font-size="11">refreshed ${esc(stamp)}</text>
  ${[153, 307, 460, 613, 767].map((x) => `<line x1="${x}" y1="41" x2="${x}" y2="169" stroke="rgba(238,240,245,0.05)"/>`).join('\n  ')}
  ${statsCells.map(([value, label, sub], index) => `
  <g text-anchor="middle" font-family="${MONO}">
    <text x="${centers[index]}" y="94" fill="${accents[index]}" font-size="29" font-weight="500">${esc(value)}</text>
    <text x="${centers[index]}" y="121" fill="${TEXT2}" font-size="12">${esc(label)}</text>
    <text x="${centers[index]}" y="145" fill="${TEXT3}" font-size="10">${esc(sub)}</text>
  </g>`).join('')}
</svg>
`;

writeFileSync(join(ASSETS, 'banner.svg'), banner);
writeFileSync(join(ASSETS, 'heatmap.svg'), heatmap);
writeFileSync(join(ASSETS, 'stats.svg'), stats);

console.log(`Refreshed ${LOGIN} telemetry: ${total} contributions, ${current}d streak, ${repos.length} repos, ${stars} stars`);
