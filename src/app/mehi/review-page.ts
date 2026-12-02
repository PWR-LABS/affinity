export const reviewStyles = `
:root { color-scheme: light; --canvas:#f5f7f3; --surface:#fff; --ink:#192b24; --muted:#4b6055; --accent:#1d5d43; --line:#cad8ce; --soft:#eaf3ec; }
* { box-sizing:border-box; }
body { margin:0; background:var(--canvas); color:var(--ink); font:1rem/1.6 system-ui,sans-serif; }
main { width:min(100% - 2rem, 61rem); margin:0 auto; padding:2.5rem 0 3rem; }
header { padding:1.6rem 0 1.25rem; border-top:1px solid var(--line); }
.brand { font-weight:700; letter-spacing:-.045em; font-size:1.45rem; margin:0 0 1.8rem; }
.bracket { color:var(--muted); }
.period { color:var(--accent); }
.eyebrow { margin:0 0 .75rem; color:var(--accent); font-size:.83rem; font-weight:650; }
h1,h2,h3 { margin:0; line-height:1.15; letter-spacing:-.035em; }
h1 { max-width:17ch; font-size:clamp(2.35rem, 7vw, 4.6rem); font-weight:660; }
h2 { font-size:1.5rem; }
h3 { font-size:1.12rem; }
p { margin:.65rem 0 0; }
.intro { max-width:61ch; color:var(--muted); font-size:1.08rem; }
.panel { padding:clamp(1.1rem, 3vw, 1.65rem); border:1px solid var(--line); border-radius:.9rem; background:var(--surface); }
.grid { display:grid; grid-template-columns:minmax(0, 1.65fr) minmax(0, 1fr); gap:1rem; align-items:start; }
.notice { margin:1rem 0; padding:1rem; border-left:3px solid var(--accent); background:var(--soft); }
.notice p { margin:.4rem 0 0; }
small { color:var(--muted); }
a { color:var(--accent); text-underline-offset:.2em; }
.cta { display:inline-flex; align-items:center; min-height:2.8rem; gap:.5rem; border-radius:.7rem; padding:.56rem 1rem; border:1px solid var(--accent); background:var(--accent); color:#fff; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
.cta:hover { background:#174932; }
:focus-visible { outline:3px solid #5c936e; outline-offset:3px; }
details { margin-top:1rem; border-block:1px solid var(--line); padding:.8rem 0; }
summary { cursor:pointer; color:var(--accent); font-weight:650; }
li { margin:.55rem 0; }
ol,ul { padding-inline-start:1.35rem; }
.resources { display:flex; flex-wrap:wrap; gap:.5rem 1.15rem; margin-top:1rem; }
.section { margin-top:1rem; }
.lock { max-width:31rem; }
label { display:block; margin-top:.75rem; font-weight:650; }
input { margin:.35rem 0 .85rem; width:100%; min-height:2.8rem; border:1px solid var(--line); border-radius:.6rem; padding:.55rem .65rem; font:inherit; color:var(--ink); background:var(--surface); }
.error { color:#8c2f24; }
footer { margin-top:1.5rem; padding-top:1rem; border-top:1px solid var(--line); }
@media(max-width:47rem) { main { padding-top:1.2rem; } .grid { grid-template-columns:1fr; } }
`;

const experience = `
<header>
  <p class="eyebrow">MeHI Access &amp; Affordability Challenge</p>
  <h1>Find the next step when coverage changes.</h1>
  <p class="intro">[affinity.] is a free, open-source tool for navigating health coverage. Try a fictional MassHealth renewal, then explore the live product on your own.</p>
</header>
<div class="grid">
  <section class="panel" aria-labelledby="sample-title">
    <p class="eyebrow">Fictional example</p>
    <h2 id="sample-title">MassHealth asked me to renew.</h2>
    <div class="notice">
      <h3>Sample renewal notice</h3>
      <p>Review the information about your household and respond by the due date shown in your renewal notice.</p>
    </div>
    <details>
      <summary>Show my next steps</summary>
      <ol>
        <li><strong>Find the due date on your notice.</strong> Use that date to plan your response.</li>
        <li><strong>Use an official renewal channel.</strong> Follow the instructions on your notice. MassHealth lists renewal options for different situations.</li>
        <li><strong>Get help if you need it.</strong> An enrollment assister can help you understand what the notice asks for and how to respond.</li>
      </ol>
      <div class="resources">
        <a href="https://www.mass.gov/how-to/renew-your-masshealth-coverage">Official MassHealth renewal options</a>
        <a href="https://www.mass.gov/how-to/find-help-with-your-masshealth-insurance-application">Find an enrollment assister</a>
      </div>
    </details>
  </section>
  <aside class="panel" aria-labelledby="study-title">
    <h2 id="study-title">What we would validate</h2>
    <p>With a Massachusetts community health center enrollment team, we would compare the workflow with usual resources and measure:</p>
    <ul><li>Whether people find the correct next step</li><li>Time to find it and when staff help is needed</li><li>Missed escalation or false reassurance</li></ul>
    <small>The example uses fictional information. The study and partner deployment are proposed.</small>
  </aside>
</div>
<section class="panel section" aria-labelledby="explore-title">
  <h2 id="explore-title">Explore the live product</h2>
  <p>Browse [affinity.] at your own pace. The public site covers Medicaid navigation, plan comparison where supported, and provider-network checks that show their evidence.</p>
  <div class="resources">
    <a class="cta" href="/">Open [affinity.]</a>
    <a href="/medicaid">Medicaid resources</a>
    <a href="/verify/my-coverage">Coverage tools</a>
  </div>
</section>`;

export function renderReviewPage(authenticated: boolean, error = false) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>MeHI reviewer access · [affinity.]</title><style>${reviewStyles}</style></head><body><main>
  <p class="brand" aria-label="affinity"><span class="bracket">[</span>affinity<span class="period">.</span><span class="bracket">]</span></p>
  ${authenticated ? experience : `<header><h1>MeHI reviewer access</h1><p class="intro">Enter the password included with the [affinity.] application.</p></header>
  <form class="panel lock" method="post" action="/mehi">
    ${error ? '<p class="error" id="password-error" role="alert">That password didn’t match. Check your application materials and try again.</p>' : ""}
    <label for="password">Reviewer password</label>
    <input id="password" name="password" type="password" maxlength="128" autocomplete="current-password" required${error ? ' aria-describedby="password-error" aria-invalid="true"' : ""}>
    <button class="cta" type="submit">Open reviewer page</button>
  </form>`}
  <footer><small>[affinity.] by [PWR] LABS</small></footer>
  </main></body></html>`;
}
