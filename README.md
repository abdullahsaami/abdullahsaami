<style>
  .profile-root {
    --bg: #0b0d14;
    --surface: #11141c;
    --surface-2: #0e1119;
    --raised: #171b25;
    --line: rgba(238, 240, 245, 0.08);
    --line-strong: rgba(238, 240, 245, 0.14);
    --text: #eef0f5;
    --text-2: #a3a9b8;
    --text-3: #7a8296;
    --accent: #5ad1d8;
    --accent-soft: rgba(90, 209, 216, 0.1);
    --ease: cubic-bezier(0.22, 1, 0.36, 1);
    max-width: 1000px;
    margin: 0 auto;
    padding: 8px 4px 24px;
    color: var(--text);
    font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
  .profile-root * { box-sizing: border-box; }
  .wrap { width: 100%; }
  .hero { position: relative; border: 1px solid var(--line); border-radius: 16px; overflow: hidden; background: var(--surface); }
  .hero img { display: block; width: 100%; height: auto; }
  .scan { position: absolute; top: 0; bottom: 0; left: 0; width: 35%; pointer-events: none; background: linear-gradient(90deg, transparent, var(--accent-soft), transparent); animation: scan 9s linear infinite; }
  .live-row { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 18px 0 14px; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); animation: dotPulse 2.4s ease-in-out infinite; }
  .live-label, .mono, .meta, .btn, .code {
    font-family: 'JetBrains Mono', ui-monospace, Consolas, monospace;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0;
  }
  .live-label { font-size: 12px; color: var(--accent); }
  .badges { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 20px; }
  .badges a, .badges img { display: inline-block; transition: transform 160ms var(--ease); }
  .badges a:hover, .badges img:hover { transform: translateY(-2px); }
  .card { display: block; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); padding: 20px 24px; margin-bottom: 16px; animation: rise 520ms var(--ease) both; transition: border-color 200ms var(--ease), background-color 200ms var(--ease); }
  .card:hover { border-color: var(--line-strong); background: #121620; }
  .wrap > :nth-child(3) { animation-delay: 60ms; }
  .wrap > :nth-child(4) { animation-delay: 120ms; }
  .wrap > :nth-child(5) { animation-delay: 180ms; }
  .wrap > :nth-child(6) { animation-delay: 240ms; }
  .wrap > :nth-child(7) { animation-delay: 300ms; }
  .wrap > :nth-child(8) { animation-delay: 360ms; }
  .wrap > :nth-child(9) { animation-delay: 420ms; }
  .wrap > :nth-child(10) { animation-delay: 480ms; }
  summary { display: flex; align-items: center; justify-content: space-between; cursor: pointer; list-style: none; color: var(--text); font-size: 14px; font-weight: 500; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 1px solid var(--line); }
  summary::-webkit-details-marker { display: none; }
  .chev { display: inline-block; color: var(--text-3); transition: transform 200ms var(--ease); }
  details[open] .chev { transform: rotate(180deg); }
  details[open] summary { margin-bottom: 16px; }
  .meta { font-size: 12px; color: var(--text-3); }
  .body { font-size: 13px; line-height: 20px; color: var(--text-2); }
  .lead { font-size: 14px; line-height: 22px; color: var(--text); margin: 0 0 12px; }
  .code { display: block; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-2); padding: 16px; font-size: 12px; line-height: 20px; color: var(--text-2); white-space: pre-wrap; }
  .code b { color: var(--accent); font-weight: 500; }
  .panels { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; }
  .panel { flex: 1 1 320px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2); padding: 16px; transition: transform 180ms var(--ease), border-color 180ms var(--ease); }
  .panel:hover { transform: translateY(-2px); border-color: var(--line-strong); }
  .role { display: flex; align-items: center; gap: 16px; }
  .role img.logo { width: 52px; height: 52px; border-radius: 10px; border: 1px solid var(--line); background: var(--raised); }
  .role strong { display: block; font-size: 14px; font-weight: 500; margin-bottom: 8px; }
  .links { display: flex; flex-wrap: wrap; gap: 8px; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 32px; padding: 0 12px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--raised); color: var(--text); font-size: 12px; text-decoration: none; transition: background-color 160ms var(--ease), transform 160ms var(--ease), border-color 160ms var(--ease); }
  .btn:hover { background: #1d222d; border-color: var(--accent); transform: translateY(-1px); }
  .btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .btn-accent { border-color: rgba(90, 209, 216, 0.35); color: var(--accent); }
  .btn-li { background: #0a66c2; border-color: #0a66c2; color: #ffffff; }
  .btn-li:hover { background: #0b74d7; border-color: #0b74d7; }
  .badge-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .signal { height: 2px; border-radius: 2px; background: repeating-linear-gradient(90deg, var(--accent) 0 20px, transparent 20px 44px); background-size: 44px 2px; animation: dash 5s linear infinite; margin-top: 8px; }
  .foot { text-align: center; font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 11px; color: var(--text-3); line-height: 20px; }
  @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes scan { from { transform: translateX(-120%); } to { transform: translateX(400%); } }
  @keyframes dotPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
  @keyframes dash { to { background-position: 44px 0; } }
  @media (prefers-reduced-motion: reduce) {
    .scan, .dot, .signal, .card { animation: none; }
  }
</style>

<div class="profile-root">
<div class="wrap">

  <div class="hero">
    <img src="assets/banner.svg" alt="Live telemetry banner for Abdullah Saami" width="960" />
    <div class="scan"></div>
  </div>

  <div class="live-row">
    <span class="dot"></span>
    <span class="live-label">LIVE TELEMETRY — REFRESHES AUTOMATICALLY</span>
  </div>

  <div class="badges">
    <a href="https://github.com/abdullahsaami"><img src="https://img.shields.io/badge/GitHub-abdullahsaami-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
    <a href="https://saami.relybal.com"><img src="https://img.shields.io/badge/Web-saami.relybal.com-0EA5E9?style=for-the-badge&logo=globe&logoColor=white" alt="Website" /></a>
    <a href="https://www.linkedin.com/in/abdullahsaami"><img src="https://img.shields.io/badge/LinkedIn-abdullahsaami-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
    <img src="https://img.shields.io/badge/Location-India-FBBF24?style=for-the-badge" alt="India" />
  </div>

  <div class="card" align="center">
    <img src="https://streak-stats.demolab.com/?user=abdullahsaami&theme=tokyonight&hide_border=true" alt="Live contribution streak" />
  </div>

  <div class="card" align="center">
    <img src="assets/stats.svg" alt="Live statistics including private repositories" width="920" />
  </div>

  <details open class="card">
    <summary>About <span class="meta">01</span><span class="chev">⌄</span></summary>
    <p class="lead">Abdullah Saami — independent developer, co-founder and operations director. I turn messy workflows into tools people can actually use, and I learn something at every point.</p>
    <div class="code"><b>$ whoami</b>
Abdullah Saami  |  Independent developer  |  India
<b>$ focus</b>
Web products, workflow tooling, developer experience</div>
  </details>

  <details open class="card">
    <summary>Activity <span class="meta">02</span><span class="chev">⌄</span></summary>
    <img src="assets/heatmap.svg" alt="Live contribution heatmap" width="900" />
    <p class="meta" align="center">Contribution signal — total, streaks and active days update automatically</p>
  </details>

  <details open class="card">
    <summary>Toolkit <span class="meta">03</span><span class="chev">⌄</span></summary>
    <div class="badge-row">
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
    </div>
  </details>

  <details open class="card">
    <summary>Roles <span class="meta">04</span><span class="chev">⌄</span></summary>
    <div class="panels">
      <div class="panel role">
        <a href="https://github.com/RELYBAL-HUB"><img class="logo" src="https://github.com/RELYBAL-HUB.png?size=104" alt="RELYBAL HUB logo" /></a>
        <div>
          <strong>Independent developer</strong>
          <div class="links">
            <a class="btn" href="https://github.com/RELYBAL-HUB">GitHub</a>
            <a class="btn" href="https://relybal.com">relybal.com</a>
            <a class="btn btn-li" href="https://www.linkedin.com/company/relybal"><img src="https://img.shields.io/badge/LinkedIn-RELYBAL-ffffff?style=flat-square&logo=linkedin&logoColor=white&labelColor=0A66C2&color=0A66C2" alt="RELYBAL on LinkedIn" /></a>
          </div>
        </div>
      </div>
      <div class="panel role">
        <a href="https://github.com/VoltEdge-Innovation-Community"><img class="logo" src="https://github.com/VoltEdge-Innovation-Community.png?size=104" alt="VoltEdge Innovation Community logo" /></a>
        <div>
          <strong>Co-founder &amp; Operations Director</strong>
          <div class="links">
            <a class="btn" href="https://github.com/VoltEdge-Innovation-Community">GitHub</a>
            <a class="btn btn-li" href="https://www.linkedin.com/company/voltedgeic"><img src="https://img.shields.io/badge/LinkedIn-VoltEdgeIC-ffffff?style=flat-square&logo=linkedin&logoColor=white&labelColor=0A66C2&color=0A66C2" alt="VoltEdgeIC on LinkedIn" /></a>
          </div>
        </div>
      </div>
    </div>
  </details>

  <details open class="card">
    <summary>Currently <span class="meta">05</span><span class="chev">⌄</span></summary>
    <div class="code"><b>$ cat now</b>
learning   : data science fundamentals, deeper TypeScript, React patterns
building   : small web products and useful little tools
interested : clean UI, developer experience, things that ship</div>
  </details>

  <details open class="card">
    <summary>Contact <span class="meta">06</span><span class="chev">⌄</span></summary>
    <div class="links">
      <a class="btn" href="https://saami.relybal.com">Web</a>
      <a class="btn btn-li" href="https://www.linkedin.com/in/abdullahsaami"><img src="https://img.shields.io/badge/-LinkedIn-ffffff?style=flat-square&logo=linkedin&logoColor=white&labelColor=0A66C2&color=0A66C2" alt="LinkedIn" /></a>
      <a class="btn" href="https://github.com/abdullahsaami">GitHub</a>
      <a class="btn btn-accent" href="mailto:saami@relybal.com">saami@relybal.com</a>
    </div>
  </details>

  <div class="signal"></div>
  <div class="foot">built with curiosity and too many open tabs</div>

</div>
</div>
