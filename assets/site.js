(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu mobilne */
  const t = document.querySelector('.menu-toggle'), m = document.getElementById('menu');
  t.addEventListener('click', () => { const o = m.classList.toggle('open'); t.setAttribute('aria-expanded', o); });

  /* Faza Księżyca – liczona lokalnie, bez API */
  const moonLit = document.getElementById('moon-lit');
  if (moonLit) {
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  const p = (((Date.now() - ref) / 864e5) % syn + syn) % syn / syn;
  const k = Math.cos(2 * Math.PI * p), r = 46, c = 50, rx = Math.abs(k) * r;
  const wax = p < .5, gib = k < 0;
  const outer = wax ? 1 : 0, inner = wax ? (gib ? 1 : 0) : (gib ? 0 : 1);
  const illum = (1 - k) / 2;
  moonLit.setAttribute('d', illum < .01 ? '' :
    `M${c} ${c - r} A${r} ${r} 0 0 ${outer} ${c} ${c + r} A${rx} ${r} 0 0 ${inner} ${c} ${c - r}Z`);
  const d = p * syn;
  const name = d < 1.85 || d > 27.68 ? 'nów' : d < 5.54 ? 'przybywający sierp' : d < 9.23 ? 'pierwsza kwadra' :
    d < 12.92 ? 'Księżyc przybywający' : d < 16.61 ? 'pełnia' : d < 20.30 ? 'Księżyc ubywający' :
    d < 23.99 ? 'ostatnia kwadra' : 'ubywający sierp';
  document.getElementById('moon-name').textContent = 'Dziś: ' + name;
  document.documentElement.style.setProperty('--moon-light', (.15 + illum * .75).toFixed(2));
  }

  /* Głębokościomierz */
  const zones = [...document.querySelectorAll('[data-depth]')];
  const gauge = document.querySelector('.gauge'), ol = gauge.querySelector('ol');
  const maxD = +zones[zones.length - 1].dataset.depth || 1, scale = v => Math.sqrt(v / maxD); // skala nieliniowa – jak w prawdziwym oceanie płytkie strefy są szersze
  zones.forEach(z => {
    if (z.dataset.depth === '0') return;
    const li = document.createElement('li');
    li.style.top = (scale(+z.dataset.depth) * 100) + '%';
    li.innerHTML = `<a href="#${z.id}" data-label="${z.dataset.depth} m – ${z.dataset.zone}" aria-label="${z.dataset.zone}, ${z.dataset.depth} metrów"></a>`;
    ol.appendChild(li);
  });
  const links = [...ol.querySelectorAll('a')];
  const depthEl = document.getElementById('depth'), zoneEl = document.getElementById('zone');
  const canvas = document.getElementById('plankton');
  const progress = document.querySelector('.read-progress');
  let depth = 0;
  function update() {
    const mid = scrollY + innerHeight * .5;
    let i = 0;
    for (let j = 0; j < zones.length; j++) if (zones[j].offsetTop <= mid) i = j;
    const a = zones[i], b = zones[i + 1];
    let v = +a.dataset.depth;
    if (b) { const f = Math.min(1, (mid - a.offsetTop) / (b.offsetTop - a.offsetTop)); v += f * (b.dataset.depth - a.dataset.depth); }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) v = maxD;
    depth = v;
    depthEl.textContent = Math.round(v).toLocaleString('pl-PL') + ' m';
    zoneEl.textContent = a.dataset.zone;
    gauge.style.setProperty('--g', scale(v).toFixed(4));
    gauge.classList.toggle('on', scrollY > innerHeight * .35);
    links.forEach(l => l.setAttribute('aria-current', l.getAttribute('href') === '#' + a.id));
    canvas.style.opacity = Math.max(0, Math.min(1, (v - 600) / 1400)).toFixed(2);
    progress && (progress.style.transform = `scaleX(${Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight || 1))})`);
  }
  addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', update);
  update();

  /* Bioluminescencja – kilkadziesiąt punktów, tylko w głębinach */
  if (!reduce) {
    const ctx = canvas.getContext('2d'); let W, H, dots = [], running = false;
    const size = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    for (let n = 0; n < 46; n++) dots.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, s: .00004 + Math.random() * .00012, ph: Math.random() * 6.28 });
    const draw = time => {
      if (depth < 600 || document.hidden) { running = false; return; }
      ctx.clearRect(0, 0, W, H);
      for (const o of dots) {
        o.y -= o.s * 16; if (o.y < -.02) { o.y = 1.02; o.x = Math.random(); }
        const a = .25 + .55 * (0.5 + 0.5 * Math.sin(time / 1400 + o.ph));
        ctx.beginPath(); ctx.arc(o.x * W + Math.sin(time / 3000 + o.ph) * 8, o.y * H, o.r, 0, 6.28);
        ctx.fillStyle = `rgba(143,232,214,${a})`; ctx.shadowColor = 'rgba(143,232,214,.9)'; ctx.shadowBlur = 8; ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    const kick = () => { if (!running && depth >= 600) { running = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', kick, { passive: true }); document.addEventListener('visibilitychange', kick);
  }

  /* Sonar – jeden impuls, gdy dopłyniesz do dna */
  const sonar = document.getElementById('sonar');
  if (sonar && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { sonar.classList.add('ping'); ob.disconnect(); } }), { threshold: .8 }).observe(sonar);
  }
  sonar && sonar.addEventListener('pointerenter', () => { if (reduce) return; sonar.classList.remove('ping'); void sonar.offsetWidth; sonar.classList.add('ping'); });

  /* Kopiowanie numeru konta */
  document.querySelector('.copy-btn')?.addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(e.target.dataset.copy); e.target.textContent = 'Skopiowano numer konta'; }
    catch { e.target.textContent = 'Zaznacz numer powyżej i skopiuj'; }
  });

  /* Formularz zgłoszenia – w prototypie nic nie jest wysyłane */
  const form = document.getElementById('zgloszenie');
  if (form) {
    const anon = form.querySelector('#f-anonim'), name = form.querySelector('#f-imie');
    anon?.addEventListener('change', () => { name.disabled = anon.checked; if (anon.checked) name.value = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [...form.querySelectorAll('[required]')].filter(el => !el.checkValidity());
      form.querySelectorAll('.field-error').forEach(n => n.remove());
      form.querySelectorAll('[aria-invalid]').forEach(n => n.removeAttribute('aria-invalid'));
      bad.forEach(el => {
        el.setAttribute('aria-invalid', 'true');
        const msg = document.createElement('p'); msg.className = 'field-error'; msg.id = el.id + '-err';
        msg.textContent = el.type === 'checkbox' ? 'Zaznacz zgodę, żebyśmy mogli przechowywać Twoją relację.' : el.type === 'email' ? 'Wpisz adres e-mail w formacie nazwa@domena.pl.' : 'Uzupełnij to pole.';
        el.setAttribute('aria-describedby', msg.id);
        (el.closest('.check') || el).insertAdjacentElement('afterend', msg);
      });
      if (bad.length) { bad[0].focus(); return; }
      const done = document.getElementById('zgloszenie-ok');
      form.hidden = true; done.hidden = false; done.focus();
    });
  }
})();
