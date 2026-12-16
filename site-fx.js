(function () {
  /* ── 1. CANVAS ──────────────────────────────── */
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-fx';
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', zIndex: '0', pointerEvents: 'none'
  });
  document.body.prepend(canvas);

  /* ── 2. CSS INJECTIONS ──────────────────────── */
  const style = document.createElement('style');
  style.textContent = `
    nav,section,main,article,div.blog-page-header,ul.post-list,footer,h1,p,header
      { position:relative; z-index:2; }
    body::after {
      content:''; position:fixed; inset:0; z-index:1; pointer-events:none;
      background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.055) 2px,rgba(0,0,0,.055) 4px);
    }
    #read-prog {
      position:fixed; top:0; left:0; height:2px; width:0%;
      background:#98c379; z-index:999;
      box-shadow:0 0 8px #98c37966;
      transition:width .1s linear;
    }
    .rv { opacity:0; transform:translateY(10px); transition:opacity .4s ease,transform .4s ease; transition-delay:var(--d,0s); }
    .rv.on { opacity:1; transform:none; }
    .post-body>* { opacity:0; transform:translateY(8px); transition:opacity .38s ease,transform .38s ease; }
    .post-body>.on { opacity:1; transform:none; }
    .entry,.post-item { position:relative; }
    .entry::before,.post-item::before {
      content:''; position:absolute; left:0; top:0; bottom:0; width:2px;
      background:#98c379; transform:scaleY(0); transform-origin:top; transition:transform .32s ease;
    }
    .entry.on::before,.post-item.on::before { transform:scaleY(1); }
    .post-item { transition:padding-left .15s ease; }
    .post-item:hover { padding-left:10px; }
    .post-item:hover .post-link { color:var(--green,#98c379); }
    .divider::after {
      background:linear-gradient(90deg,#1e1e1e 0%,#98c37944 50%,#1e1e1e 100%);
      background-size:200% 100%; animation:scanfx 3s linear infinite;
    }
    .post-body h2 { position:relative; display:inline-block; }
    .post-body h2::after { content:''; position:absolute; left:0; bottom:-2px; height:1px; width:100%; background:linear-gradient(90deg,#e5c07b,transparent); }
    .post-body blockquote { animation:bqpulse 4s ease-in-out infinite; }
    @keyframes scanfx { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    @keyframes bqpulse { 0%,100%{border-left-color:#e5c07b} 50%{border-left-color:#98c37988} }
    @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0} }
    #tcur { display:inline-block; width:9px; height:1em; background:#98c379; vertical-align:middle; margin-left:2px; animation:blink 1.1s step-end infinite; }
  `;
  document.head.appendChild(style);

  /* ── 3. PROGRESS BAR ────────────────────────── */
  const prog = document.createElement('div');
  prog.id = 'read-prog';
  document.body.prepend(prog);
  window.addEventListener('scroll', () => {
    const d = document.documentElement;
    prog.style.width = Math.min((d.scrollTop / (d.scrollHeight - d.clientHeight)) * 100, 100) + '%';
  }, { passive: true });

  /* ── 5–8. OBSERVERS ─────────────────────────── */
  window.addEventListener('DOMContentLoaded', () => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { threshold: .07 });
    document.querySelectorAll('.rv, .entry, .post-item').forEach(el => io.observe(el));
    document.querySelectorAll('.post-body > *').forEach((el, i) => {
      el.style.transitionDelay = (Math.min(i,4) * 0.045) + 's';
      io.observe(el);
    });
    /* cursor hide */
    const tcur = document.getElementById('tcur');
    if (tcur) setTimeout(() => { tcur.style.display = 'none'; }, 2400);
  });
})();
