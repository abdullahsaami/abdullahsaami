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

async function searchCommitCount(q) {
  try {
    const response = await fetch(`https://api.github.com/search/commits?q=${encodeURIComponent(q)}&per_page=1`, {
      headers: { ...headers, Accept: 'application/vnd.github.cloak-preview' },
    });
    if (!response.ok) return null;
    const json = await response.json();
    return json.incomplete_results ? null : json.total_count;
  } catch {
    return null;
  }
}

async function searchTotal(path, q, extraHeaders = {}) {
  try {
    const response = await fetch(`https://api.github.com/${path}?q=${encodeURIComponent(q)}&per_page=1`, {
      headers: { ...headers, ...extraHeaders },
    });
    if (!response.ok) return null;
    const json = await response.json();
    return json.incomplete_results ? null : json.total_count;
  } catch {
    return null;
  }
}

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
      createdAt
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
        totalCommitContributions
        totalIssueContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalRepositoryContributions
        restrictedContributionsCount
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

const calendar = data.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap((week) => week.contributionDays);
const total = calendar.totalContributions;
const cc = data.contributionsCollection;

let longest = 0;
let run = 0;
for (const day of days) {
  if (day.contributionCount > 0) {
    run += 1;
    longest = Math.max(longest, run);
  } else {
    run = 0;
  }
}

// Today can still be empty while the streak is alive, so ignore a zero-count
// today before counting backwards.
const todayKey = new Date().toISOString().slice(0, 10);
const streakDays = [...days];
if (streakDays.at(-1)?.date === todayKey && streakDays.at(-1)?.contributionCount === 0) {
  streakDays.pop();
}
let current = 0;
for (let index = streakDays.length - 1; index >= 0; index -= 1) {
  if (streakDays[index].contributionCount > 0) current += 1;
  else break;
}

const activeDays = days.filter((day) => day.contributionCount > 0).length;
const last30 = days.slice(-30);
const last30Total = last30.reduce((sum, day) => sum + day.contributionCount, 0);
const last7Total = days.slice(-7).reduce((sum, day) => sum + day.contributionCount, 0);
const active30 = last30.filter((day) => day.contributionCount > 0).length;
const active90 = days.slice(-90).filter((day) => day.contributionCount > 0).length;

const lastActive = [...days].reverse().find((day) => day.contributionCount > 0);
const daysSinceActive = lastActive
  ? Math.max(0, Math.floor((Date.now() - new Date(`${lastActive.date}T00:00:00Z`).getTime()) / 86400000))
  : 999;
const status = daysSinceActive <= 3 ? 'ACTIVE' : daysSinceActive <= 14 ? 'RECENT' : 'QUIET';

// All-time contributions: GitHub allows at most 1 year per contributionsCollection
// query, so walk year-by-year from the account creation date to today.
const created = new Date(data.createdAt || '2026-06-22T00:00:00Z');
const allDayMap = new Map();
let cursor = new Date(Date.UTC(created.getUTCFullYear(), created.getUTCMonth(), created.getUTCDate()));
const today = new Date();
let guard = 0;
while (cursor < today && guard < 20) {
  guard += 1;
  const end = new Date(cursor);
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  const from = cursor.toISOString();
  const to = (end < today ? end : today).toISOString();
  try {
    const chunk = await graphql(
      `query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) { contributionsCollection(from: $from, to: $to) {
          contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
        } }
      }`,
      { login: LOGIN, from, to }
    );
    for (const week of chunk.user.contributionsCollection.contributionCalendar.weeks) {
      for (const day of week.contributionDays) allDayMap.set(day.date, day.contributionCount);
    }
  } catch {
    break;
  }
  cursor = end;
}
const allDays = [...allDayMap.entries()].map(([date, count]) => ({ date, contributionCount: count }));
const allTimeContributions = allDays.reduce((sum, day) => sum + day.contributionCount, 0) || total;
const allTimeActiveDays = allDays.filter((day) => day.contributionCount > 0).length;

const monthKeys = [];
for (let offset = 11; offset >= 0; offset -= 1) {
  const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - offset, 1));
  monthKeys.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
}
const monthlyTotals = Object.fromEntries(monthKeys.map((key) => [key, 0]));
for (const day of days) {
  const key = day.date.slice(0, 7);
  if (monthlyTotals[key] !== undefined) monthlyTotals[key] += day.contributionCount;
}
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
    if (!entry.color && edge.node.color) entry.color = edge.node.color;
    languageMap.set(name, entry);
  }
}
const languages = [...languageMap.entries()]
  .map(([name, value]) => ({ name, ...value }))
  .sort((a, b) => b.size - a.size)
  .slice(0, 5);
const languageTotal = languages.reduce((sum, lang) => sum + lang.size, 0) || 1;

const stamp = new Date().toISOString().slice(0, 10);

const MONO = "Consolas, 'SFMono-Regular', monospace";
const C = {
  bg: '#0b1220',
  bar: '#111c2e',
  stroke: '#223049',
  grid: 'rgba(238,240,245,0.05)',
  text: '#eef0f5',
  text2: '#a3a9b8',
  text3: '#7a8296',
  accent: '#5ad1d8',
  green: '#4cc38a',
  gold: '#d9a441',
  purple: '#a78bfa',
  pink: '#f472b6',
};

function svg(w, h, aria, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(aria)}">
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.bg}" stroke="${C.stroke}"/>
${body}
</svg>
`;
}

const statusColor = status === 'ACTIVE' ? C.green : status === 'RECENT' ? C.gold : C.pink;

function terminalBar(w, title, meta = '') {
  const metaText = meta
    ? `<text x="${w - 24}" y="28" text-anchor="end" fill="${C.text3}" font-family="${MONO}" font-size="11">${esc(meta)}</text>`
    : '';
  return `  <rect x="1" y="1" width="${w - 2}" height="44" rx="14" fill="${C.bar}"/>
  <rect x="1" y="29" width="${w - 2}" height="16" fill="${C.bar}"/>
  <line x1="1" y1="45.5" x2="${w - 1}" y2="45.5" stroke="${C.stroke}"/>
  <circle cx="26" cy="23" r="6" fill="#ff5f57"/>
  <circle cx="48" cy="23" r="6" fill="#febc2e"/>
  <circle cx="70" cy="23" r="6" fill="#28c840"/>
  <text x="96" y="28" fill="${C.text3}" font-family="${MONO}" font-size="13">${esc(title)}</text>
  ${metaText}`;
}

// ---------------------------------------------------------------- title
function titleSvg(mobile) {
  if (mobile) {
    return svg(440, 168, 'Abdullah Saami', `  <g font-family="${MONO}" text-anchor="middle">
    <text x="220" y="54" fill="${C.accent}" font-size="26" font-weight="700">Abdullah Saami</text>
    <text x="220" y="84" fill="${C.text2}" font-size="12">Independent Developer</text>
    <text x="220" y="104" fill="${C.text2}" font-size="12">Aspiring Director of Operations</text>
    <text x="220" y="130" fill="${C.text3}" font-size="11">B.E. CSE (Data Science) · India</text>
    <line x1="150" y1="146" x2="290" y2="146" stroke="${C.accent}" stroke-width="1" opacity="0.4"/>
  </g>`);
  }
  return svg(960, 150, 'Abdullah Saami', `  <g font-family="${MONO}" text-anchor="middle">
    <text x="480" y="58" fill="${C.accent}" font-size="44" font-weight="700">Abdullah Saami</text>
    <text x="480" y="92" fill="${C.text2}" font-size="16">Independent Developer · Aspiring Director of Operations</text>
    <text x="480" y="118" fill="${C.text3}" font-size="13">B.E. CSE (Data Science) · India</text>
    <line x1="380" y1="134" x2="580" y2="134" stroke="${C.accent}" stroke-width="1" opacity="0.4"/>
  </g>`);
}

// --------------------------------------------------------------- banner
function bannerSvg(mobile) {
  const signal = `${total} contributions · ${current}d streak · ${repos.length} repos · ${stars} stars`;
  if (mobile) {
    return svg(440, 300, 'Live telemetry banner for Abdullah Saami', `  ${terminalBar(440, 'abdullahsaami@github')}
  <g font-family="${MONO}">
    <text x="20" y="76" fill="${C.accent}" font-size="13">$ whoami</text>
    <text x="20" y="98" fill="${C.text}" font-size="20" font-weight="500">Abdullah Saami</text>
    <text x="20" y="126" fill="${C.accent}" font-size="13">$ role</text>
    <text x="20" y="146" fill="${C.text2}" font-size="12">Aspiring Director of Operations</text>
    <text x="20" y="164" fill="${C.text2}" font-size="12">AI-assisted Full Stack Developer</text>
    <text x="20" y="192" fill="${C.accent}" font-size="13">$ locate</text>
    <text x="20" y="212" fill="${C.text2}" font-size="12">${esc(data.location ?? 'India')} · building on the web</text>
    <text x="20" y="240" fill="${C.accent}" font-size="13">$ signal</text>
    <text x="20" y="260" fill="${C.text3}" font-size="11">${esc(`${total} contributions · ${current}d streak`)}</text>
    <text x="20" y="278" fill="${C.text3}" font-size="11">${esc(`${repos.length} repos · ${stars} stars · refreshed daily`)}</text>
  </g>`);
  }
  return svg(960, 220, 'Live telemetry banner for Abdullah Saami', `  <g stroke="${C.grid}" stroke-width="1">
    ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 60 + 28}" y1="45" x2="${i * 60 + 28}" y2="176"/>`).join('\n    ')}
    ${Array.from({ length: 4 }, (_, i) => `<line x1="28" y1="${i * 43 + 46}" x2="932" y2="${i * 43 + 46}"/>`).join('\n    ')}
  </g>
  <rect x="-320" y="45" width="240" height="131" fill="rgba(90,209,216,0.05)">
    <animateTransform attributeName="transform" type="translate" from="0 0" to="1280 0" dur="9s" repeatCount="indefinite"/>
  </rect>
  ${terminalBar(960, 'abdullahsaami@github: ~/profile')}
  <g font-family="${MONO}">
    <text x="30" y="92" fill="${C.accent}" font-size="16">$ whoami</text>
    <text x="150" y="94" fill="${C.text}" font-size="28" font-weight="500">${esc(data.name ?? LOGIN)}</text>
    <line x1="150" y1="100" x2="430" y2="100" stroke="${C.accent}" stroke-width="1" opacity="0.35"/>
    <text x="30" y="130" fill="${C.accent}" font-size="16">$ role</text>
    <text x="150" y="130" fill="${C.text2}" font-size="16">Aspiring Director of Operations · AI-assisted Full Stack Developer</text>
    <text x="30" y="164" fill="${C.accent}" font-size="16">$ locate</text>
    <text x="150" y="164" fill="${C.text2}" font-size="16">${esc(data.location ?? 'India')} · building on the web</text>
    <text x="30" y="198" fill="${C.accent}" font-size="16">$ signal</text>
    <text x="150" y="198" fill="${C.text3}" font-size="13">${esc(signal)}</text>
  </g>`);
}

// ---------------------------------------------------------- stat cards
const yearFloor = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
const totalCommits = (await searchCommitCount(`author:${LOGIN}`)) ?? cc.totalCommitContributions;
const yearCommits = (await searchCommitCount(`author:${LOGIN} committer-date:>=${yearFloor}`)) ?? cc.totalCommitContributions;
const allTimePRs = (await searchTotal('search/issues', `type:pr author:${LOGIN}`)) ?? cc.totalPullRequestContributions;

const allTimeCells = [
  [String(allTimeContributions), 'contributions', 'all time · all repos', C.accent],
  [String(totalCommits), 'total commits', 'all time · public + private', C.green],
  [String(allTimePRs), 'pull requests', 'all time', C.purple],
  [String(repos.length), 'public repos', `${originals.length} built / ${forks} fork`, C.accent],
  [privateCount, 'private repos', 'account wide', C.gold],
  [String(stars), 'stars earned', `across ${repos.filter((r) => r.stargazerCount > 0).length} repos`, C.green],
  [String(data.followers.totalCount), 'followers', 'all time', C.text2],
  [String(allTimeActiveDays), 'active days', 'all time', C.text],
];

const yearCells = [
  [String(total), 'contributions', 'last 12 months', C.accent],
  [String(yearCommits), 'commits', 'last 12 months · all repos', C.green],
  [String(activeDays), 'active days', 'last 12 months', C.text],
  [String(cc.totalPullRequestContributions), 'pull requests', 'last 12 months', C.purple],
  [`${current}d`, 'current streak', 'live', C.accent],
  [`${longest}d`, 'longest streak', 'last 12 months', C.gold],
  [String(last30Total), 'contributions', 'last 30 days', C.green],
  [String(last7Total), 'contributions', 'last 7 days', C.text2],
];

function gridCard(mobile, cells, title, aria, meta) {
  if (mobile) {
    const body = cells.map(([value, label, sub, color], index) => {
      const lastOdd = cells.length % 2 === 1 && index === cells.length - 1;
      const x = lastOdd ? 220 : index % 2 === 0 ? 110 : 330;
      const y = 92 + Math.floor(index / 2) * 104;
      return `    <g text-anchor="middle" font-family="${MONO}">
      <text x="${x}" y="${y}" fill="${color}" font-size="34" font-weight="500">${esc(value)}</text>
      <text x="${x}" y="${y + 23}" fill="${C.text2}" font-size="14">${esc(label)}</text>
      <text x="${x}" y="${y + 40}" fill="${C.text3}" font-size="11">${esc(sub)}</text>
    </g>`;
    });
    return svg(440, 470, aria, `  ${terminalBar(440, title)}
  <line x1="220" y1="46" x2="220" y2="470" stroke="${C.grid}"/>
${[150, 254, 358].map((y) => `  <line x1="20" y1="${y}" x2="420" y2="${y}" stroke="${C.grid}"/>`).join('\n')}
${body.join('\n')}`);
  }
  const body = cells.map(([value, label, sub, color], index) => {
    const x = 115 + (index % 4) * 230;
    const y = 105 + Math.floor(index / 4) * 105;
    return `    <g text-anchor="middle" font-family="${MONO}">
      <text x="${x}" y="${y}" fill="${color}" font-size="36" font-weight="500">${esc(value)}</text>
      <text x="${x}" y="${y + 25}" fill="${C.text2}" font-size="13">${esc(label)}</text>
      <text x="${x}" y="${y + 44}" fill="${C.text3}" font-size="10">${esc(sub)}</text>
    </g>`;
  });
  return svg(920, 270, aria, `  ${terminalBar(920, title, meta)}
${[230, 460, 690].map((x) => `  <line x1="${x}" y1="46" x2="${x}" y2="270" stroke="${C.grid}"/>`).join('\n')}
  <line x1="20" y1="165" x2="900" y2="165" stroke="${C.grid}"/>
${body.join('\n')}`);
}

function statsSvg(mobile) {
  return gridCard(mobile, allTimeCells, '~/stats --all-time', 'All-time GitHub statistics for Abdullah Saami', `refreshed ${stamp}`);
}
function yearSvg(mobile) {
  return gridCard(mobile, yearCells, '~/stats --last-12-months', 'Last 12 months GitHub statistics for Abdullah Saami', `refreshed ${stamp}`);
}

// -------------------------------------------------- employer activity
function activitySvg(mobile) {
  const w = mobile ? 440 : 920;
  const h = mobile ? 350 : 310;
  const max = niceMax(Math.max(1, ...Object.values(monthlyTotals)));
  const x0 = mobile ? 24 : 44;
  const x1 = w - 24;
  const yT = mobile ? 168 : 142;
  const yB = mobile ? 284 : 248;
  const slot = (x1 - x0) / monthKeys.length;
  const barW = mobile ? 14 : 42;
  const bars = monthKeys.map((key, index) => {
    const value = monthlyTotals[key];
    const x = x0 + index * slot + (slot - barW) / 2;
    const barH = value === 0 ? 2 : Math.max(4, (value / max) * (yB - yT));
    const label = new Date(`${key}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    return `<rect x="${x.toFixed(1)}" y="${(yB - barH).toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="3" fill="${value === 0 ? '#151d2b' : C.accent}"/>
    <text x="${(x + barW / 2).toFixed(1)}" y="${yB + 18}" text-anchor="middle" fill="${C.text3}" font-family="${MONO}" font-size="${mobile ? 8 : 10}">${esc(label)}</text>
    <text x="${(x + barW / 2).toFixed(1)}" y="${(yB - barH - 6).toFixed(1)}" text-anchor="middle" fill="${C.text2}" font-family="${MONO}" font-size="${mobile ? 8 : 9}">${value}</text>`;
  }).join('\n  ');
  const statusLine = `${status} · last active ${lastActive ? lastActive.date : 'unknown'} (${daysSinceActive}d ago)`;
  const recency = mobile
    ? `<text x="20" y="116" fill="${C.text2}" font-family="${MONO}" font-size="11">${esc(`30d: ${active30} active days · 90d: ${active90} active`)}</text>`
    : `<text x="24" y="116" fill="${C.text2}" font-family="${MONO}" font-size="12">${esc(`30d: ${active30} active days · 90d: ${active90} active days · last year: ${activeDays} active days`)}</text>`;
  return svg(w, h, 'Live activity status for Abdullah Saami', `  ${terminalBar(w, '~/activity --status', `refreshed ${stamp}`)}
  <rect x="${mobile ? 20 : 24}" y="58" width="${mobile ? 120 : 150}" height="28" rx="6" fill="${statusColor}" opacity="0.16"/>
  <text x="${mobile ? 32 : 36}" y="77" fill="${statusColor}" font-family="${MONO}" font-size="13" font-weight="700">${esc(status)}</text>
  <text x="${mobile ? 150 : 190}" y="77" fill="${C.text2}" font-family="${MONO}" font-size="${mobile ? 10 : 12}">${esc(`last active: ${lastActive ? lastActive.date : 'unknown'} · ${daysSinceActive}d ago`)}</text>
  ${recency}
  <line x1="20" y1="132" x2="${w - 20}" y2="132" stroke="${C.grid}"/>
  <line x1="${x0}" y1="${yB}" x2="${x1}" y2="${yB}" stroke="${C.stroke}"/>
  ${bars}
  ${mobile ? `<text x="20" y="${h - 14}" fill="${C.text3}" font-family="${MONO}" font-size="10">monthly contributions · public + private</text>` : `<text x="24" y="${h - 16}" fill="${C.text3}" font-family="${MONO}" font-size="10">monthly contributions · public + private · ${esc(statusLine)}</text>`}`);
}

// --------------------------------------------------------------- streak
function streakSvg(mobile) {
  const cells = [
    [`${current}d`, 'current streak', 'live', C.accent],
    [`${longest}d`, 'longest streak', 'record', C.gold],
    [String(allTimeContributions), 'contributions', 'all time', C.green],
  ];
  if (mobile) {
    return svg(440, 180, 'Live contribution streak', `  ${terminalBar(440, '~/streak')}
  ${cells.map(([value, label, sub, color], index) => {
    const centers = [73, 220, 367];
    return `<g text-anchor="middle" font-family="${MONO}">
    <text x="${centers[index]}" y="98" fill="${color}" font-size="32" font-weight="500">${esc(value)}</text>
    <text x="${centers[index]}" y="124" fill="${C.text2}" font-size="11">${esc(label)}</text>
    <text x="${centers[index]}" y="143" fill="${C.text3}" font-size="9">${esc(sub)}</text>
  </g>`;
  }).join('\n  ')}`);
  }
  return svg(920, 170, 'Live contribution streak', `  ${terminalBar(920, '~/streak --live', `last 7 days: ${last7Total}`)}
${[307, 613].map((x) => `  <line x1="${x}" y1="46" x2="${x}" y2="170" stroke="${C.grid}"/>`).join('\n')}
  ${cells.map(([value, label, sub, color], index) => {
    const centers = [153, 460, 767];
    return `<g text-anchor="middle" font-family="${MONO}">
    <text x="${centers[index]}" y="104" fill="${color}" font-size="40" font-weight="500">${esc(value)}</text>
    <text x="${centers[index]}" y="133" fill="${C.text2}" font-size="13">${esc(label)}</text>
    <text x="${centers[index]}" y="154" fill="${C.text3}" font-size="10">${esc(sub)}</text>
  </g>`;
  }).join('\n  ')}`);
}

// ---------------------------------------------------------------- graph
function niceMax(value) {
  if (value <= 3) return 3;
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / power;
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return step * power;
}

function graphSvg(mobile) {
  const counts = last30.map((day) => day.contributionCount);
  const max = niceMax(Math.max(1, ...counts));
  const w = mobile ? 440 : 920;
  const h = mobile ? 250 : 250;
  const x0 = mobile ? 42 : 58;
  const x1 = w - 26;
  const yT = mobile ? 78 : 82;
  const yB = mobile ? 194 : 196;
  const px = (index) => x0 + (index / Math.max(1, counts.length - 1)) * (x1 - x0);
  const py = (value) => yB - (value / max) * (yB - yT);
  const points = counts.map((value, index) => `${px(index).toFixed(1)},${py(value).toFixed(1)}`).join(' ');
  const area = `${x0},${yB} ${points} ${x1},${yB}`;
  const avg = counts.reduce((sum, value) => sum + value, 0) / Math.max(1, counts.length);
  const gridLines = [0, 1, 2, 3].map((step) => {
    const value = (max / 3) * step;
    const y = py(value);
    return `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}" stroke="${C.grid}"/>
    <text x="${x0 - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="${C.text3}" font-family="${MONO}" font-size="${mobile ? 9 : 10}">${Math.round(value)}</text>`;
  });
  const every = mobile ? 7 : 5;
  const lastIndex = counts.length - 1;
  const xLabels = last30.map((day, index) => {
    const isLast = index === lastIndex;
    const showLast = isLast && index % every >= Math.ceil(every / 2);
    if (index % every !== 0 && !showLast) return '';
    const date = new Date(`${day.date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
    return `<text x="${px(index).toFixed(1)}" y="${yB + 20}" text-anchor="middle" fill="${C.text3}" font-family="${MONO}" font-size="${mobile ? 9 : 10}">${esc(date)}</text>`;
  }).join('\n    ');
  const dots = counts.map((value, index) => (value > 0
    ? `<circle cx="${px(index).toFixed(1)}" cy="${py(value).toFixed(1)}" r="${mobile ? 2 : 2.5}" fill="${C.accent}"/>`
    : '')).join('');
  return svg(w, h, 'Live 30-day contribution graph for Abdullah Saami', `  ${terminalBar(w, '~/contributions --graph', mobile ? '' : `${last30Total} in 30d · avg ${avg.toFixed(1)}`)}
  ${gridLines.join('\n  ')}
  <polygon points="${area}" fill="rgba(90,209,216,0.10)"/>
  <line x1="${x0}" y1="${py(avg).toFixed(1)}" x2="${x1}" y2="${py(avg).toFixed(1)}" stroke="${C.gold}" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>
  <polyline points="${points}" fill="none" stroke="${C.accent}" stroke-width="${mobile ? 2 : 2.5}" stroke-linejoin="round" stroke-linecap="round"/>
  ${dots}
  ${xLabels}
  ${mobile ? `<text x="20" y="${h - 12}" fill="${C.text3}" font-family="${MONO}" font-size="10">${esc(`${last30Total} contributions · last 30 days`)}</text>` : ''}`);
}

// -------------------------------------------------------------- heatmap
function heatColor(count) {
  if (count === 0) return '#151d2b';
  if (count <= 2) return '#1c3a2c';
  if (count <= 5) return '#1f5c3a';
  if (count <= 10) return '#238636';
  return '#3fb950';
}

function heatmapSvg(mobile) {
  const weeks = calendar.weeks;
  const shown = mobile ? weeks.slice(-20) : weeks;
  const w = mobile ? 440 : 900;
  const h = mobile ? 210 : 190;
  const x0 = mobile ? 42 : 58;
  const y0 = mobile ? 58 : 60;
  const pitch = mobile ? 18 : 15;
  const size = mobile ? 14 : 12;
  const cells = [];
  let previousMonth = -1;
  for (let index = 0; index < shown.length; index += 1) {
    const weekDays = shown[index].contributionDays;
    const first = new Date(`${weekDays[0].date}T00:00:00Z`);
    if (first.getUTCMonth() !== previousMonth) {
      previousMonth = first.getUTCMonth();
      if (!mobile || index % 4 === 0) {
        cells.push(`<text x="${x0 + index * pitch}" y="${y0 - 10}" fill="${C.text3}" font-family="${MONO}" font-size="${mobile ? 9 : 10}">${first.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })}</text>`);
      }
    }
    for (let row = 0; row < weekDays.length; row += 1) {
      const count = weekDays[row].contributionCount;
      cells.push(`<rect x="${x0 + index * pitch}" y="${y0 + row * pitch}" width="${size}" height="${size}" rx="3" fill="${heatColor(count)}"/>`);
    }
  }
  const legend = ['#151d2b', '#1c3a2c', '#1f5c3a', '#238636', '#3fb950'];
  const legendY = h - 14;
  return svg(w, h, 'Live contribution heatmap for Abdullah Saami', `  <text x="20" y="24" fill="${C.text2}" font-family="${MONO}" font-size="${mobile ? 11 : 11}">~/contributions --heatmap</text>
  <text x="${w - 20}" y="24" text-anchor="end" fill="${C.text3}" font-family="${MONO}" font-size="${mobile ? 9 : 10}">${esc(String(total))} this year · ${esc(stamp)}</text>
  <g fill="${C.text3}" font-family="${MONO}" font-size="${mobile ? 8 : 9}">
    <text x="${mobile ? 18 : 20}" y="${y0 + pitch + 10}">Mon</text>
    <text x="${mobile ? 18 : 20}" y="${y0 + pitch * 3 + 10}">Wed</text>
    <text x="${mobile ? 18 : 20}" y="${y0 + pitch * 5 + 10}">Fri</text>
  </g>
  ${cells.join('\n  ')}
  <g font-family="${MONO}" font-size="${mobile ? 9 : 10}" fill="${C.text3}">
    <text x="${w - 196}" y="${legendY}">Less</text>
    ${legend.map((color, index) => `<rect x="${w - 160 + index * 17}" y="${legendY - 10}" width="11" height="11" rx="3" fill="${color}"/>`).join('\n    ')}
    <text x="${w - 60}" y="${legendY}">More</text>
  </g>`);
}

// -------------------------------------------------------------- languages
function langsSvg(mobile) {
  const rows = languages.length
    ? languages
    : [{ name: 'No public language data', size: 1, color: C.text3 }];
  if (mobile) {
    return svg(440, 300, 'Top languages for Abdullah Saami', `  ${terminalBar(440, '~/languages')}
  ${rows.map((lang, index) => {
    const y = 84 + index * 42;
    const pct = Math.round((lang.size / languageTotal) * 100);
    const width = Math.max(4, (lang.size / languageTotal) * 396);
    return `<g font-family="${MONO}">
    <text x="20" y="${y}" fill="${C.text2}" font-size="13">${esc(lang.name)}</text>
    <text x="420" y="${y}" text-anchor="end" fill="${C.text3}" font-size="12">${pct}%</text>
    <rect x="20" y="${y + 8}" width="400" height="9" rx="4" fill="#151d2b"/>
    <rect x="20" y="${y + 8}" width="${width.toFixed(1)}" height="9" rx="4" fill="${esc(lang.color || C.accent)}"/>
  </g>`;
  }).join('\n  ')}`);
  }
  return svg(920, 240, 'Top languages for Abdullah Saami', `  ${terminalBar(920, '~/languages --by-size', `${languages.length} languages`)}
  ${rows.map((lang, index) => {
    const y = 82 + index * 34;
    const pct = Math.round((lang.size / languageTotal) * 100);
    const width = Math.max(4, (lang.size / languageTotal) * 600);
    return `<g font-family="${MONO}">
    <text x="24" y="${y}" fill="${C.text2}" font-size="12">${esc(lang.name)}</text>
    <rect x="170" y="${y - 10}" width="600" height="11" rx="4" fill="#151d2b"/>
    <rect x="170" y="${y - 10}" width="${width.toFixed(1)}" height="11" rx="4" fill="${esc(lang.color || C.accent)}"/>
    <text x="800" y="${y}" fill="${C.text3}" font-size="11">${pct}%</text>
  </g>`;
  }).join('\n  ')}`);
}

const files = {
  'title.svg': titleSvg(false),
  'title-mobile.svg': titleSvg(true),
  'banner.svg': bannerSvg(false),
  'banner-mobile.svg': bannerSvg(true),
  'stats.svg': statsSvg(false),
  'stats-mobile.svg': statsSvg(true),
  'year.svg': yearSvg(false),
  'year-mobile.svg': yearSvg(true),
  'activity.svg': activitySvg(false),
  'activity-mobile.svg': activitySvg(true),
  'streak.svg': streakSvg(false),
  'streak-mobile.svg': streakSvg(true),
  'graph.svg': graphSvg(false),
  'graph-mobile.svg': graphSvg(true),
  'heatmap.svg': heatmapSvg(false),
  'heatmap-mobile.svg': heatmapSvg(true),
  'langs.svg': langsSvg(false),
  'langs-mobile.svg': langsSvg(true),
};

for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(ASSETS, name), content);
}

console.log(`Refreshed ${LOGIN} telemetry: all-time ${allTimeContributions} contributions / ${totalCommits} commits / ${allTimePRs} PRs, 1y ${total} contributions / ${yearCommits} commits, status ${status} (${daysSinceActive}d), ${Object.keys(files).length} assets`);
