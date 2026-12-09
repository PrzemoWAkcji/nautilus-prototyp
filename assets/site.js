(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Uruchamia pętlę tylko, gdy element jest na ekranie */
  function whenVisible(el, start, stop) {
    if (!el) return;
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop()), { rootMargin: '100px' }).observe(el);
  }

  /* ——— Menu mobilne ——— */
  const toggle = $('.menu-toggle'), menu = $('#menu');
  toggle?.addEventListener('click', () => { const o = menu.classList.toggle('open'); toggle.setAttribute('aria-expanded', o); });

  /* ——— Rozwijane „Działy” ——— */
  const dzBtn = $('.dz-btn'), dzPanel = $('#dzialy');
  if (dzBtn && dzPanel) {
    const setDz = o => { dzBtn.setAttribute('aria-expanded', o); dzPanel.hidden = !o; };
    dzBtn.addEventListener('click', e => { e.stopPropagation(); setDz(dzPanel.hidden); });
    document.addEventListener('click', e => { if (!dzPanel.hidden && !e.target.closest('.dz')) setDz(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dzPanel.hidden) { setDz(false); dzBtn.focus(); } });
    $$('a', dzPanel).forEach(a => a.addEventListener('click', () => { setDz(false); menu?.classList.remove('open'); toggle?.setAttribute('aria-expanded', false); }));
  }

  /* ——— Księżyc w bieżącej fazie (bez API) ——— */
  const moonLit = $('#moon-lit');
  let illum = .5;
  if (moonLit) {
    const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
    const p = (((Date.now() - ref) / 864e5) % syn + syn) % syn / syn;
    const k = Math.cos(2 * Math.PI * p), r = 46, c = 50, rx = Math.abs(k) * r;
    const wax = p < .5, gib = k < 0;
    illum = (1 - k) / 2;
    moonLit.setAttribute('d', illum < .01 ? '' :
      `M${c} ${c - r} A${r} ${r} 0 0 ${wax ? 1 : 0} ${c} ${c + r} A${rx} ${r} 0 0 ${wax ? (gib ? 1 : 0) : (gib ? 0 : 1)} ${c} ${c - r}Z`);
    const d = p * syn;
    const name = d < 1.85 || d > 27.68 ? 'nów' : d < 5.54 ? 'przybywający sierp' : d < 9.23 ? 'pierwsza kwadra' :
      d < 12.92 ? 'Księżyc przybywający' : d < 16.61 ? 'pełnia' : d < 20.30 ? 'Księżyc ubywający' :
      d < 23.99 ? 'ostatnia kwadra' : 'ubywający sierp';
    $('#moon-name').textContent = 'Dziś: ' + name;
    document.documentElement.style.setProperty('--moon-light', (.25 + illum * .75).toFixed(2));
    const refl = $('.reflection');
    if (refl) for (let i = 0; i < 16; i++) {
      const s = document.createElement('i');
      s.style.top = (i * 6 + Math.random() * 3) + '%';
      s.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (2 + Math.random() * 2.5).toFixed(2) + 's';
      refl.appendChild(s);
    }
  }

  /* ——— Niebo: gwiazdy i nieznane światło ——— */
  const sky = $('#sky');
  if (sky) {
    const ctx = sky.getContext('2d'); let W, H, stars = [], raf = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), b = sky.getBoundingClientRect();
      W = b.width; H = b.height; sky.width = W * dpr; sky.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round(W * H / 2600) }, () => ({ x: Math.random() * W, y: Math.random() * H * .98, r: Math.random() < .08 ? 1.4 + Math.random() : .3 + Math.random() * .8, t: Math.random() * 6.28, s: .5 + Math.random() * 2 }));
      draw(0);
    };
    const draw = time => {
      ctx.clearRect(0, 0, W, H);
      for (const st of stars) {
        const a = .35 + .65 * (reduce ? .7 : (.5 + .5 * Math.sin(time / 1000 * st.s + st.t)));
        const fade = clamp(1 - st.y / H * .55, 0, 1);
        ctx.globalAlpha = a * fade; ctx.fillStyle = '#f4efe2';
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
    requestAnimationFrame(size); addEventListener('resize', size);
    if (!reduce) whenVisible(sky, () => { if (!raf) raf = requestAnimationFrame(loop); }, () => { cancelAnimationFrame(raf); raf = 0; });

    /* Nieznane światło przelatuje co kilkanaście sekund – kliknięcie prowadzi do zgłoszenia */
    const ufo = $('.ufo');
    if (ufo && !reduce) {
      const fly = () => {
        const host = sky.parentElement.getBoundingClientRect();
        const w = host.width, h = host.height;
        const ltr = Math.random() < .5;
        const p0 = { x: ltr ? -30 : w + 30, y: h * (.15 + Math.random() * .25) };
        const p2 = { x: ltr ? w + 30 : -30, y: h * (.1 + Math.random() * .3) };
        const p1 = { x: w * (.3 + Math.random() * .4), y: h * (.02 + Math.random() * .2) };
        const dur = 9000 + Math.random() * 4000, t0 = performance.now();
        const hover = .35 + Math.random() * .3; // w połowie drogi na chwilę zawisa
        const step = now => {
          let t = (now - t0) / dur; if (t > 1) { ufo.style.opacity = 0; setTimeout(fly, 14000 + Math.random() * 10000); return; }
          let u = t < hover ? t / hover * .5 : t < hover + .18 ? .5 : .5 + (t - hover - .18) / (1 - hover - .18) * .5;
          const x = (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x;
          const y = (1 - u) ** 2 * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y + (u === .5 ? Math.sin(now / 160) * 3 : 0);
          ufo.style.transform = `translate(${x}px,${y}px)`;
          ufo.style.opacity = Math.min(1, t * 8, (1 - t) * 8);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      setTimeout(fly, 3500);
    }
  }

  /* ——— Instrumenty: głębokość, temperatura, ciśnienie ——— */
  const zones = $$('[data-depth]');
  const hud = $('.hud');
  const maxD = zones.length ? +zones[zones.length - 1].dataset.depth || 1 : 1;
  const scale = v => Math.sqrt(clamp(v / maxD, 0, 1));
  const tempAt = d => d < 200 ? lerp(14, 11, d / 200) : d < 1000 ? lerp(11, 4.5, (d - 200) / 800) : lerp(4.5, 1.8, clamp((d - 1000) / 3000, 0, 1));
  const ol = $('.hud ol');
  if (ol) zones.forEach(z => {
    if (!z.id) return;
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${z.id}" data-label="${z.dataset.depth} m – ${z.dataset.zone}" aria-label="${z.dataset.zone}, ${z.dataset.depth} metrów"></a>`;
    ol.appendChild(li);
  });
  const ticks = $('#ticks');
  if (ticks) {
    let s = '';
    for (let i = 0; i <= 40; i++) {
      const a = (-135 + 270 * i / 40) * Math.PI / 180, big = i % 10 === 0;
      const r1 = big ? 40 : 44, r2 = 48;
      s += `<line x1="${60 + r1 * Math.sin(a)}" y1="${60 - r1 * Math.cos(a)}" x2="${60 + r2 * Math.sin(a)}" y2="${60 - r2 * Math.cos(a)}" stroke="${big ? '#ecd49c' : '#8fa3a3'}" stroke-width="${big ? 1.6 : .8}"/>`;
    }
    // podziałka w skali pierwiastkowej: 0, 1/16, 1/4, 9/16 i całość maks. głębokości strony
    [0, 1, 2, 3, 4].map(k => { const v = maxD * k * k / 16; return v >= 1000 ? Math.round(v / 50) * 50 : Math.round(v / 5) * 5; }).forEach(v => {
      const a = (-135 + 270 * scale(v)) * Math.PI / 180;
      s += `<text x="${60 + 32 * Math.sin(a)}" y="${60 - 32 * Math.cos(a) + 3}" text-anchor="middle" font-size="7" fill="#b6c3c2" font-family="Familjen Grotesk, sans-serif">${v >= 1000 ? +(v / 1000).toFixed(2) + 'k' : v}</text>`;
    });
    ticks.innerHTML = s;
  }
  const links = $$('a', ol || document.createElement('i'));
  const el = { depth: $('#depth'), temp: $('#temp'), press: $('#press'), zone: $('#zone'), needle: $('.needle') };
  const marine = $('#marine'), wheel = $('.wheel svg'), progress = $('.read-progress');
  let depth = 0, lastY = scrollY, drift = 0;
  function update() {
    if (!zones.length) return;
    const mid = scrollY + innerHeight * .5;
    let i = 0;
    for (let j = 0; j < zones.length; j++) if (zones[j].getBoundingClientRect().top + scrollY <= mid) i = j;
    const a = zones[i], b = zones[i + 1];
    const ta = a.getBoundingClientRect().top + scrollY;
    let v = +a.dataset.depth;
    if (b) { const tb = b.getBoundingClientRect().top + scrollY; v += clamp((mid - ta) / (tb - ta), 0, 1) * (b.dataset.depth - a.dataset.depth); }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) v = maxD;
    depth = v;
    if (el.depth) {
      el.depth.textContent = Math.round(v).toLocaleString('pl-PL') + ' m';
      el.temp && (el.temp.textContent = tempAt(v).toLocaleString('pl-PL', { maximumFractionDigits: 1 }) + ' °C');
      el.press && (el.press.textContent = Math.round(1 + v / 10).toLocaleString('pl-PL') + ' atm');
      el.zone.textContent = a.dataset.zone;
      el.needle && (el.needle.style.transform = `rotate(${-135 + 270 * scale(v)}deg)`);
    }
    hud?.classList.toggle('on', scrollY > innerHeight * .4);
    links.forEach(l => l.setAttribute('aria-current', l.getAttribute('href') === '#' + a.id));
    marine && (marine.style.opacity = clamp((scrollY - innerHeight * .45) / (innerHeight * .4), 0, 1).toFixed(2));
    wheel && document.documentElement.style.setProperty('--wheel', (scrollY * .18).toFixed(1) + 'deg');
    progress && (progress.style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - innerHeight || 1), 0, 1)})`);
    drift += scrollY - lastY; lastY = scrollY;
    sound.depth(v);
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', update);

  /* ——— Morski śnieg i bioluminescencja ——— */
  if (marine && !reduce) {
    const ctx = marine.getContext('2d'); let W, H, parts = [], running = false;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      marine.width = W * dpr; marine.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: .3 + Math.random() * .7, ph: Math.random() * 6.28, glow: Math.random() < .12 }));
    };
    size(); addEventListener('resize', size);
    const frame = t => {
      if (document.hidden || +marine.style.opacity === 0) { running = false; return; }
      ctx.clearRect(0, 0, W, H);
      const deep = clamp((depth - 500) / 1500, 0, 1);
      const push = drift; drift = 0;
      for (const p of parts) {
        p.y += .12 * p.z - push * p.z * .35;   // śnieg opada, a przy zanurzaniu „unosi się” obok okrętu
        p.x += Math.sin(t / 2600 + p.ph) * .12 * p.z;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
        if (p.glow && deep > 0) {
          const a = deep * (.25 + .75 * (.5 + .5 * Math.sin(t / 900 + p.ph * 3)));
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7 * p.z + 2);
          g.addColorStop(0, `rgba(160,255,235,${a})`); g.addColorStop(1, 'rgba(127,240,216,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * p.z + 2, 0, 6.283); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(225,235,230,${.12 + .35 * p.z * (1 - deep * .5)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, .5 + p.z * 1.1, 0, 6.283); ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    };
    const kick = () => { if (!running && +marine.style.opacity > 0) { running = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', kick, { passive: true }); document.addEventListener('visibilitychange', kick);
  }

  /* ——— Sonar archiwum: wiązka odsłania działy ——— */
  const screen = $('.sonar-screen');
  if (screen) {
    const blips = $$('.blip', screen), cats = $$('.cats a');
    blips.forEach(b => { const a = +b.dataset.a * Math.PI / 180, r = +b.dataset.r; b.style.left = 50 + r * Math.sin(a) + '%'; b.style.top = 50 - r * Math.cos(a) + '%'; });
    const sync = (key, on) => { $$(`[data-cat="${key}"]`).forEach(n => n.classList.toggle('hot', on)); };
    [...blips, ...cats].forEach(n => {
      ['pointerenter', 'focus'].forEach(e => n.addEventListener(e, () => sync(n.dataset.cat, true)));
      ['pointerleave', 'blur'].forEach(e => n.addEventListener(e, () => sync(n.dataset.cat, false)));
    });
    let raf = 0, t0 = performance.now();
    const spin = now => {
      const sw = ((now - t0) / 1000 * 60) % 360;   // pełny obrót w 6 s
      screen.style.setProperty('--sweep', sw + 'deg');
      for (const b of blips) {
        const d = (sw - +b.dataset.a + 360) % 360;
        b.style.setProperty('--o', Math.max(.18, 1 - d / 220).toFixed(2));
        b.style.setProperty('--lo', d < 50 ? (1 - d / 50).toFixed(2) : 0);
      }
      raf = requestAnimationFrame(spin);
    };
    if (reduce) blips.forEach(b => b.style.setProperty('--o', .8));
    else whenVisible(screen, () => { if (!raf) raf = requestAnimationFrame(spin); }, () => { cancelAnimationFrame(raf); raf = 0; });
  }

  /* ——— Dno: reflektor okrętu ——— */
  const floor = $('.floor-zone');
  if (floor) {
    let pointer = false, raf = 0;
    floor.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      pointer = true; const b = floor.getBoundingClientRect();
      floor.style.setProperty('--lx', (e.clientX - b.left) + 'px'); floor.style.setProperty('--ly', (e.clientY - b.top) + 'px');
    });
    floor.addEventListener('pointerleave', () => { pointer = false; });
    const sweep = t => {
      if (!pointer) { floor.style.setProperty('--lx', (50 + 32 * Math.sin(t / 3200)) + '%'); floor.style.setProperty('--ly', (62 + 14 * Math.sin(t / 2100)) + '%'); }
      raf = requestAnimationFrame(sweep);
    };
    if (!reduce) whenVisible(floor, () => { if (!raf) raf = requestAnimationFrame(sweep); }, () => { cancelAnimationFrame(raf); raf = 0; });
  }

  /* ——— Sonar przy numerze zgłoszeń ——— */
  const ping = $('#sonar');
  if (ping && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { ping.classList.add('ping'); sound.ping(); ob.disconnect(); } }), { threshold: .8 }).observe(ping);
    ping.addEventListener('pointerenter', () => { ping.classList.remove('ping'); void ping.offsetWidth; ping.classList.add('ping'); sound.ping(); });
  }

  /* ——— Dźwięk głębin (WebAudio, bez plików; domyślnie wyłączony) ——— */
  var sound = (() => {
    let ac, filter, gain, timer, on = false;
    const start = () => {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (!filter) {
        const len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
        const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
        filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 500;
        gain = ac.createGain(); gain.gain.value = 0;
        src.connect(filter).connect(gain).connect(ac.destination); src.start();
      }
      ac.resume(); gain.gain.setTargetAtTime(.35, ac.currentTime, .8);
      timer = setInterval(() => api.ping(), 7000);
    };
    const stop = () => { gain && gain.gain.setTargetAtTime(0, ac.currentTime, .3); clearInterval(timer); };
    const api = {
      toggle() { on = !on; on ? start() : stop(); return on; },
      depth(v) { if (on && filter) filter.frequency.setTargetAtTime(lerp(520, 140, clamp(v / 3000, 0, 1)), ac.currentTime, .4); },
      ping() {
        if (!on || !ac) return;
        const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), dl = ac.createDelay(), fb = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(1180, t); o.frequency.exponentialRampToValueAtTime(1100, t + 1.2);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
        dl.delayTime.value = .42; fb.gain.value = .38;
        o.connect(g); g.connect(ac.destination); g.connect(dl); dl.connect(fb).connect(dl); dl.connect(ac.destination);
        o.start(t); o.stop(t + 1.5);
      }
    };
    return api;
  })();
  $('.sound')?.addEventListener('click', e => {
    const b = e.currentTarget, on = sound.toggle();
    b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Wycisz głębiny' : 'Dźwięk głębin';
  });

  update();


  /* ——— Dziś jest… ——— */
  const today = $('#today');
  if (today) {
    const d = new Date();
    today.textContent = d.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    today.dateTime = d.toISOString().slice(0, 10);
  }

  /* ——— Film z YouTube wczytywany dopiero po kliknięciu (bez ciasteczek przed zgodą) ——— */
  const yt = $('#yt');
  yt?.querySelector('.play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + yt.dataset.id + '?autoplay=1&rel=0';
    f.title = yt.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    yt.replaceChildren(f); yt.classList.add('live');
    const sb = $('.sound[aria-pressed="true"]'); if (sb) sb.click(); // wycisz głębiny, gdy gra film
  });


  /* ——— Filtr działów na liście artykułów ——— */
  const chips = $$('.chip[data-filter]');
  if (chips.length) {
    const note = $('#filter-note');
    chips.forEach(ch => ch.addEventListener('click', () => {
      const f = ch.dataset.filter;
      chips.forEach(c => c.setAttribute('aria-pressed', c === ch));
      let n = 0;
      $$('#cards .card').forEach(card => { const show = f === 'all' || card.dataset.cat === f; card.hidden = !show; n += show; });
      note.textContent = f === 'all' ? '' : `Pokazano ${n} z tej strony. W pełnym archiwum dział ma znacznie więcej tekstów.`;
    }));
  }


  /* ——— Echosonda (ankieta) – w prototypie głos liczy się tylko lokalnie ——— */
  const poll = $('#poll');
  if (poll) {
    const inputs = $$('input', poll), total = $('#poll-total');
    const show = () => {
      const sum = inputs.reduce((a, i) => a + +i.dataset.v, 0);
      inputs.forEach(i => { const v = +i.dataset.v, lab = i.closest('label'); lab.style.setProperty('--p', (v / sum * 100).toFixed(1) + '%'); lab.querySelector('b').textContent = Math.round(v / sum * 100) + '%'; });
      total.textContent = sum;
    };
    poll.addEventListener('submit', e => {
      e.preventDefault();
      const sel = inputs.find(i => i.checked);
      if (!sel) { inputs[0].focus(); return; }
      sel.dataset.v = +sel.dataset.v + 1;
      inputs.forEach(i => i.disabled = true);
      poll.classList.add('done');
      const btn = $('button', poll); btn.textContent = 'Sygnał odebrany'; btn.disabled = true;
      show();
    });
  }

  /* ——— Kopiowanie numeru konta / linku ——— */
  $$('.copy-btn').forEach(btn => btn.addEventListener('click', async () => {
    const label = btn.textContent;
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Skopiowano'; }
    catch { btn.textContent = 'Zaznacz i skopiuj ręcznie'; }
    setTimeout(() => btn.textContent = label, 2500);
  }));

  /* ——— Formularz zgłoszenia – w prototypie nic nie jest wysyłane ——— */
  const form = $('#zgloszenie');
  if (form) {
    const anon = $('#f-anonim', form), name = $('#f-imie', form);
    anon?.addEventListener('change', () => { name.disabled = anon.checked; if (anon.checked) name.value = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      $$('.field-error', form).forEach(n => n.remove());
      $$('[aria-invalid]', form).forEach(n => n.removeAttribute('aria-invalid'));
      const bad = $$('[required]', form).filter(x => !x.checkValidity());
      bad.forEach(x => {
        x.setAttribute('aria-invalid', 'true');
        const msg = document.createElement('p'); msg.className = 'field-error'; msg.id = x.id + '-err';
        msg.textContent = x.type === 'checkbox' ? 'Zaznacz zgodę, żebyśmy mogli przechowywać Twoją relację.' : x.type === 'email' ? 'Wpisz adres e-mail w formacie nazwa@domena.pl.' : 'Uzupełnij to pole.';
        x.setAttribute('aria-describedby', msg.id);
        (x.closest('.check') || x).insertAdjacentElement('afterend', msg);
      });
      if (bad.length) { bad[0].focus(); return; }
      const done = $('#zgloszenie-ok'); form.hidden = true; done.hidden = false; done.focus();
    });
  }
})();
