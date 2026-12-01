<style>
  details {
    border: 1px solid rgba(238, 240, 245, 0.08);
    border-radius: 14px;
    background: #11141c;
    padding: 20px 24px;
    margin-bottom: 16px;
    animation: rise 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
    transition: border-color 200ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  details:hover { border-color: rgba(238, 240, 245, 0.14); background: #121620; }
  details:nth-of-type(1) { animation-delay: 60ms; }
  details:nth-of-type(2) { animation-delay: 120ms; }
  details:nth-of-type(3) { animation-delay: 180ms; }
  details:nth-of-type(4) { animation-delay: 240ms; }
  details:nth-of-type(5) { animation-delay: 300ms; }
  details:nth-of-type(6) { animation-delay: 360ms; }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    list-style: none;
    font-size: 14px;
    font-weight: 500;
    color: #eef0f5;
    padding-bottom: 12px;
    margin-bottom: 16px;
    border-bottom: 1px solid rgba(238, 240, 245, 0.08);
  }
  summary::-webkit-details-marker { display: none; }
  summary span { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 12px; color: #7a8296; }
  summary span:last-child { transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
  details[open] summary span:last-child { transform: rotate(180deg); }
  img[alt="Live telemetry banner for Abdullah Saami"] {
    display: block;
    width: 100%;
    max-width: 960px;
    border-radius: 16px;
    animation: heroIn 600ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  b code { color: #5ad1d8; font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 12px; animation: pulse 2.4s ease-in-out infinite; }
  code { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 12px; color: #a3a9b8; }
  pre {
    border: 1px solid rgba(238, 240, 245, 0.08);
    border-radius: 10px;
    background: #0e1119;
    padding: 16px;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 12px;
    line-height: 20px;
    color: #a3a9b8;
    white-space: pre-wrap;
    overflow: auto;
  }
  pre b { color: #5ad1d8; font-weight: 500; }
  p[align="center"] a img, div[align="center"] a img { transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1); }
  p[align="center"] a:hover img, div[align="center"] a:hover img { transform: translateY(-2px); }
  div[align="center"] img { border-radius: 14px; }
  p[align="center"] { text-align: center; }
  table { width: 100%; border-collapse: separate; border-spacing: 0 16px; }
  td {
    border: 1px solid rgba(238, 240, 245, 0.08);
    border-radius: 12px;
    background: #0e1119;
    padding: 16px;
    vertical-align: middle;
    transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  tr:hover td { border-color: rgba(90, 209, 216, 0.28); }
  td img[alt$="logo"] { width: 52px; height: 52px; border-radius: 10px; border: 1px solid rgba(238, 240, 245, 0.08); }
  td strong { display: block; font-size: 14px; font-weight: 500; color: #eef0f5; margin-bottom: 8px; }
  td a { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 12px; text-decoration: none; }
  a[href^="mailto:"] {
    border: 1px solid rgba(90, 209, 216, 0.35);
    border-radius: 8px;
    padding: 6px 12px;
    color: #5ad1d8;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 12px;
    text-decoration: none;
    transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  a[href^="mailto:"]:hover { background: rgba(90, 209, 216, 0.1); }
  a[href*="linkedin.com/in/"] { border-radius: 8px; background: #0a66c2; padding: 2px; }
  hr {
    height: 2px;
    border: 0;
    border-radius: 2px;
    background: repeating-linear-gradient(90deg, #5ad1d8 0 20px, transparent 20px 44px);
    background-size: 44px 2px;
    animation: dash 5s linear infinite;
    margin: 24px 0 8px;
  }
  sub { color: #7a8296; font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 11px; }
  @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes heroIn { from { opacity: 0.6; transform: scale(0.99); } to { opacity: 1; transform: scale(1); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
  @keyframes dash { to { background-position: 44px 0; } }
  @media (prefers-reduced-motion: reduce) {
    details, hr, b code, img[alt="Live telemetry banner for Abdullah Saami"] { animation: none; }
  }
</style>

<p align="center"><img src="assets/banner.svg" alt="Live telemetry banner for Abdullah Saami" width="960" /></p>

<p align="center"><b><code>● LIVE TELEMETRY — REFRESHES AUTOMATICALLY</code></b></p>

<p align="center">
  <a href="https://github.com/abdullahsaami"><img src="https://img.shields.io/badge/GitHub-abdullahsaami-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://saami.relybal.com"><img src="https://img.shields.io/badge/Web-saami.relybal.com-0EA5E9?style=for-the-badge&logo=globe&logoColor=white" alt="Website" /></a>
  <a href="https://www.linkedin.com/in/abdullahsaami"><img src="https://img.shields.io/badge/LinkedIn-abdullahsaami-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <img src="https://img.shields.io/badge/Location-India-FBBF24?style=for-the-badge" alt="India" />
</p>

<div align="center"><img src="https://streak-stats.demolab.com/?user=abdullahsaami&theme=tokyonight&hide_border=true" alt="Live contribution streak" /></div>

<div align="center"><img src="assets/stats.svg" alt="Live statistics including private repositories" width="920" /></div>

<details open>
  <summary>About <span>01</span><span>⌄</span></summary>
  <p>Abdullah Saami — independent developer, co-founder and operations director. I turn messy workflows into tools people can actually use, and I learn something at every point.</p>
  <pre><b>$ whoami</b>
Abdullah Saami  |  Independent developer  |  India
<b>$ focus</b>
Web products, workflow tooling, developer experience</pre>
</details>

<details open>
  <summary>Activity <span>02</span><span>⌄</span></summary>
  <img src="assets/heatmap.svg" alt="Live contribution heatmap" width="900" />
  <p align="center">Contribution signal — total, streaks and active days update automatically</p>
</details>

<details open>
  <summary>Toolkit <span>03</span><span>⌄</span></summary>
  <p align="center">
    <img src="https://img.shields.io/badge/-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
    <img src="https://img.shields.io/badge/-Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/-HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/-CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/-React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/-TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/-Git-F05032?style=for-the-badge&logo=git&logoColor=white" alt="Git" />
    <img src="https://img.shields.io/badge/-Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  </p>
</details>

<details open>
  <summary>Roles <span>04</span><span>⌄</span></summary>
  <table>
    <tr>
      <td><a href="https://github.com/RELYBAL-HUB"><img src="https://github.com/RELYBAL-HUB.png?size=104" alt="RELYBAL HUB logo" /></a></td>
      <td>
        <strong>Independent developer</strong>
        <a href="https://github.com/RELYBAL-HUB">GitHub</a> ·
        <a href="https://relybal.com">relybal.com</a> ·
        <a href="https://www.linkedin.com/company/relybal"><img src="https://img.shields.io/badge/LinkedIn-RELYBAL-ffffff?style=flat-square&logo=linkedin&logoColor=white&labelColor=0A66C2&color=0A66C2" alt="RELYBAL on LinkedIn" /></a>
      </td>
    </tr>
    <tr>
      <td><a href="https://github.com/VoltEdge-Innovation-Community"><img src="https://github.com/VoltEdge-Innovation-Community.png?size=104" alt="VoltEdge Innovation Community logo" /></a></td>
      <td>
        <strong>Co-founder &amp; Operations Director</strong>
        <a href="https://github.com/VoltEdge-Innovation-Community">GitHub</a> ·
        <a href="https://www.linkedin.com/company/voltedgeic"><img src="https://img.shields.io/badge/LinkedIn-VoltEdgeIC-ffffff?style=flat-square&logo=linkedin&logoColor=white&labelColor=0A66C2&color=0A66C2" alt="VoltEdgeIC on LinkedIn" /></a>
      </td>
    </tr>
  </table>
</details>

<details open>
  <summary>Currently <span>05</span><span>⌄</span></summary>
  <pre><b>$ cat now</b>
learning   : data science fundamentals, deeper TypeScript, React patterns
building   : small web products and useful little tools
interested : clean UI, developer experience, things that ship</pre>
</details>

<details open>
  <summary>Contact <span>06</span><span>⌄</span></summary>
  <p align="center">
    <a href="https://saami.relybal.com">Web</a> ·
    <a href="https://www.linkedin.com/in/abdullahsaami"><img src="https://img.shields.io/badge/-LinkedIn-ffffff?style=flat-square&logo=linkedin&logoColor=white&labelColor=0A66C2&color=0A66C2" alt="LinkedIn" /></a> ·
    <a href="https://github.com/abdullahsaami">GitHub</a> ·
    <a href="mailto:saami@relybal.com">saami@relybal.com</a>
  </p>
</details>

<hr />

<p align="center"><sub>built with curiosity and too many open tabs</sub></p>
