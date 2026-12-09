// Budlab — interactions (no dependencies)
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // year
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // nav: shadow on scroll, progress bar, steps line, active link
  const nav = $('.nav');
  const progress = $('.progress');
  const steps = $('.steps');
  const stepsLine = $('.steps__line span');
  const links = $$('.nav__links a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const sy = window.scrollY;
    const max = document.body.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', sy > 10);
    progress.style.setProperty('--p', max > 0 ? (sy / max).toFixed(4) : 0);
    if (steps && stepsLine) {
      const r = steps.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.2)));
      stepsLine.style.setProperty('--s', t.toFixed(3));
      $$('.step', steps).forEach((s, i, all) => s.classList.toggle('lit', t >= i / all.length + 0.05 || (innerWidth < 960 && s.getBoundingClientRect().top < innerHeight * 0.7)));
    }
    let current = null;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = links[i]; });
    links.forEach(a => a.classList.toggle('active', a === current));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // theme toggle (dark / light), remembered in localStorage
  const metaTheme = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    const label = dark ? 'Světlý režim' : 'Tmavý režim';
    $$('.theme').forEach(b => { b.setAttribute('aria-label', label); b.title = label; });
    if (metaTheme) metaTheme.content = dark ? '#0E1613' : '#16765A';
  };
  $$('.theme').forEach(b => b.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    try { localStorage.setItem('budlab-theme', dark ? 'dark' : 'light'); } catch (_) {}
    syncTheme();
  }));
  syncTheme();

  // mobile menu
  const burger = $('.burger');
  const setMenu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // scroll reveal
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
    : null;
  const watch = el => io ? io.observe(el) : el.classList.add('in');
  $$('.reveal').forEach(watch);

  // price count-up in hero card
  const count = $('.count');
  if (count && !reduce) {
    const to = +count.dataset.to, fmt = n => n.toLocaleString('cs-CZ');
    const start = performance.now() + 1500, dur = 1200;
    count.textContent = '0';
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - start) / dur));
      const e = 1 - Math.pow(1 - p, 3);
      count.textContent = fmt(Math.round(to * e / 100) * 100);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if (fine && !reduce) {
    // 3D tilt on the offer card
    const card = $('.tilt');
    const wrap = $('.hero__card-wrap');
    if (card && wrap) {
      wrap.addEventListener('pointermove', e => {
        const r = wrap.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
      });
      wrap.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    }
    // spotlight that follows the cursor on service cards
    $$('.card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', (e.clientX - r.left) + 'px');
      c.style.setProperty('--y', (e.clientY - r.top) + 'px');
    }));
    // magnetic buttons
    $$('.magnet').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + 'px');
        b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  // portfolio from data/projects.json
  const list = $('#projects-list');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const typeLabel = { landing: 'Web-vizitka', multipage: 'Firemní web', webapp: 'Webová aplikace' };
  const mock = '<div class="mock"><div class="mock__bar"><i></i><i></i><i></i></div><div class="mock__hero"></div><div class="mock__row"><i></i><i></i><i></i></div></div>';
  const emptyCard = (title, text, d) => `
    <a class="project project--empty reveal" style="--d:${d}" href="#kontakt">
      <span class="plus">+</span><h3>${title}</h3><p>${text}</p>
    </a>`;
  const render = projects => {
    const real = projects.filter(p => !p.draft);
    let html = real.map((p, i) => {
      const img = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title?.cs)}" loading="lazy" data-fallback>` : mock;
      const tag = p.url ? 'a' : 'div';
      const href = p.url ? ` href="${esc(p.url)}" target="_blank" rel="noopener"` : '';
      return `<${tag} class="project reveal" style="--d:${i % 3}"${href}>
        <div class="project__img">${img}</div>
        <div class="project__body">
          <span class="mono">${p.clientProject ? (p.pendingApproval ? 'Pro klienta · návrh · ' : 'Pro klienta · ') : p.fictional ? 'Fiktivní koncept · ' : p.concept ? 'Koncept · ' : ''}${esc(typeLabel[p.type] || p.type)} · ${esc(p.year)}</span>
          <h3>${esc(p.client)}</h3>
          <p>${esc(p.summary?.cs)}</p>
          ${p.tasks?.cs?.length ? `<ul class="project__tasks" aria-label="Co web umí">${p.tasks.cs.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        </div></${tag}>`;
    }).join('');
    const fillers = [
      ['Váš web může být tady', 'Hledám první klienty. Návrh je zdarma a cena zvýhodněná.'],
      ['Kavárna, salon, servis?', 'Ukážu vám, jak by mohl vypadat váš nový web.'],
      ['Máte nápad na aplikaci?', 'Rezervace, objednávky, klientská zóna. Pojďme to probrat.']
    ];
    const n = real.length ? (3 - real.length % 3) % 3 : 3;
    html += fillers.slice(0, n).map((f, i) => emptyCard(f[0], f[1], (real.length + i) % 3)).join('');
    list.innerHTML = html;
    $$('img[data-fallback]', list).forEach(img => img.addEventListener('error', () => { img.parentElement.innerHTML = mock; }));
    $$('.reveal', list).forEach(watch);
  };
  fetch('data/projects.json')
    .then(r => r.ok ? r.json() : { projects: [] })
    .then(d => render(d.projects || []))
    .catch(() => render([]));

  // contact form -> FormSubmit (sends to budlab.studio@gmail.com, no backend needed)
  const form = $('#contact-form');
  if (form) {
    const TO = 'budlab.studio@gmail.com';
    const note = $('.form__note', form);
    const btn = $('button[type="submit"]', form);
    const label = $('.btn__label', btn);
    const noteDefault = note.textContent;
    const shownAt = Date.now();
    const fields = $$('input[required]', form);
    const okContact = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.replace(/\D/g, '').length >= 9;
    const setNote = (text, state) => { note.innerHTML = text; note.dataset.state = state || ''; };
    const mailto = () => {
      const f = new FormData(form);
      const body = `Jméno / firma: ${f.get('Jméno / firma')}\nKontakt: ${f.get('Kontakt')}\n\n${f.get('Zpráva') || ''}`;
      return `mailto:${TO}?subject=${encodeURIComponent('Poptávka webu — ' + f.get('Jméno / firma'))}&body=${encodeURIComponent(body)}`;
    };
    fields.forEach(i => i.addEventListener('input', () => i.classList.remove('bad')));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.classList.contains('sending')) return;
      const name = form.elements['Jméno / firma'], reach = form.elements['Kontakt'];
      name.value = name.value.trim(); reach.value = reach.value.trim();
      const bad = [];
      if (!name.value) bad.push(name);
      if (!okContact(reach.value)) bad.push(reach);
      fields.forEach(i => i.classList.toggle('bad', bad.includes(i)));
      if (bad.length) {
        setNote(bad.includes(reach) && reach.value ? 'Zadejte platný e-mail nebo telefon.' : 'Vyplňte prosím jméno a kontakt.', 'error');
        bad[0].focus();
        return;
      }
      // spam: honeypot filled or sent faster than a human could type -> pretend success
      if (form.elements._honey.value || Date.now() - shownAt < 3000) { form.classList.add('sent'); setNote('Děkuji, zpráva odešla.', 'ok'); return; }

      // FormData body = "simple" CORS request (no preflight), which Safari handles reliably.
      const data = new FormData(form);
      data.delete('_next');
      if (/@/.test(reach.value)) data.set('_replyto', reach.value);
      form.classList.add('sending'); btn.disabled = true; label.textContent = 'Odesílám…';
      setNote(noteDefault, '');
      const done = msg => {
        form.reset();
        form.classList.add('sent');
        label.textContent = 'Odesláno';
        setNote(msg, 'ok');
      };
      const fail = () => {
        label.textContent = 'Zkusit znovu';
        btn.disabled = false;
        setNote(`Zprávu se nepodařilo odeslat. Zkuste to znovu, nebo napište přímo na <a href="${mailto()}">${TO}</a>.`, 'error');
      };
      let r;
      try {
        r = await fetch(`https://formsubmit.co/ajax/${TO}`, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data
        });
      } catch (err) {
        // Request left the browser but the response could not be read (CORS/redirect quirks,
        // seen on iPad Safari while the e-mail still arrived). Offline -> real failure.
        if (navigator.onLine === false) fail();
        else done(`Děkuji, zpráva je na cestě. Kdyby se do 24 hodin nic neozvalo, napište prosím na <a href="mailto:${TO}">${TO}</a>.`);
        form.classList.remove('sending');
        return;
      }
      try {
        const res = await r.clone().json().catch(() => null);
        // Only an explicit false from FormSubmit or a non-2xx status counts as an error.
        if (!r.ok || (res && (res.success === false || res.success === 'false'))) throw new Error((res && res.message) || r.status);
        done('Děkuji! Zpráva dorazila, ozvu se do 24 hodin. <b>— Kyryl</b>');
      } catch (err) {
        fail();
      } finally {
        form.classList.remove('sending');
      }
    });
  }
})();
