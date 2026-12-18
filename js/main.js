/* ROTA 160 · Richard
   Troque CHECKOUT_URL pelo link do seu checkout (Kiwify, Hotmart, Cakto, Perfect Pay...).
   Enquanto estiver vazio, os botões levam até a seção da oferta. */
const CHECKOUT_URL = 'https://pay.cakto.com.br/5rzu5m8_1498225';

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* abertura: barras de cinema se recolhem */
  const html = document.documentElement;
  const open = () => { if (html.classList.contains('is-loaded')) return; html.classList.add('is-loaded'); setTimeout(() => html.classList.add('is-shown'), 2000); };
  addEventListener('load', open); setTimeout(open, 1800);

  $('#year').textContent = new Date().getFullYear();

  /* botões de compra */
  $$('[data-buy]').forEach(a => {
    if (CHECKOUT_URL) { a.href = CHECKOUT_URL; a.rel = 'noopener'; }
    else a.href = '#oferta';
  });

  /* revelar ao rolar */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* faixa do topo: repete o texto para cobrir a tela */
  $$('.tape').forEach(t => {
    const tr = $('.tape__track', t), g = tr.innerHTML;
    const w = tr.getBoundingClientRect().width || 600;
    const n = Math.max(2, Math.ceil(Math.max(innerWidth, screen.width || 0) * 1.2 / w));
    tr.innerHTML = g.repeat(n * 2);
    t.style.setProperty('--tdur', (n * w / 50).toFixed(1) + 's');
  });

  /* nav: encolhe ao rolar, lente sob o link ativo, menu mobile */
  const nav = $('.nav'), wrap = $('.nav-wrap'), burger = $('.burger');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', () => {
    const open = wrap.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.sheet a').forEach(a => a.addEventListener('click', () => { wrap.classList.remove('nav-open'); burger.setAttribute('aria-expanded', false); }));

  const lens = $('.nav__lens'), links = $$('.nav__links a');
  const moveLens = a => {
    if (!a) { lens.style.opacity = 0; return; }
    lens.style.left = a.offsetLeft + 'px'; lens.style.width = a.offsetWidth + 'px'; lens.style.opacity = 1;
  };
  let active = null;
  links.forEach(a => { a.addEventListener('mouseenter', () => moveLens(a)); });
  $('.nav__links').addEventListener('mouseleave', () => moveLens(active));
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.classList.toggle('is-active', l.hash === '#' + e.target.id));
    active = links.find(l => l.hash === '#' + e.target.id) || null; moveLens(active);
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const s = $(l.hash); if (s) secIO.observe(s); });

  /* holofote que segue o cursor */
  $$('.spot').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* trailer: cenas com barras de progresso estilo stories */
  (() => {
    const box = $('#trailer'); if (!box) return;
    const scenes = $$('.scene', box), bars = $$('.trailer__bars i', box), tc = $('#tc'), btn = $('#trailerToggle');
    const DUR = 4200; let i = 0, t0 = performance.now(), paused = still, elapsed = 0, visible = true;
    const PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>';
    const PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>';
    const show = n => {
      i = (n + scenes.length) % scenes.length;
      scenes.forEach((s, k) => s.classList.toggle('is-on', k === i));
      bars.forEach((b, k) => b.style.setProperty('--p', k < i ? 1 : 0));
      tc.textContent = scenes[i].dataset.tc; elapsed = 0; t0 = performance.now();
    };
    const loop = now => {
      if (!paused && visible) {
        elapsed += now - t0;
        const p = Math.min(elapsed / DUR, 1);
        bars[i].style.setProperty('--p', p);
        if (p >= 1) show(i + 1);
      }
      t0 = now; requestAnimationFrame(loop);
    };
    const setBtn = () => { btn.innerHTML = paused ? PLAY : PAUSE; btn.setAttribute('aria-label', paused ? 'Continuar cenas' : 'Pausar cenas'); };
    btn.addEventListener('click', e => { e.stopPropagation(); paused = !paused; setBtn(); });
    box.addEventListener('click', e => {
      const r = box.getBoundingClientRect();
      show(e.clientX - r.left < r.width / 3 ? i - 1 : i + 1);
    });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
    setBtn(); show(0); requestAnimationFrame(loop);
  })();

  /* comparador antes/depois */
  (() => {
    const c = $('#compare'); if (!c) return;
    const r = $('.compare__range', c);
    const set = v => c.style.setProperty('--x', v + '%');
    r.addEventListener('input', () => set(r.value));
    /* pequena "dica" de movimento quando aparece na tela */
    if (!still) new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const step = now => {
        const k = Math.min((now - t0) / 1800, 1);
        const v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k);
        set(v); r.value = v; if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: .6 }).observe(c);
  })();

  /* estrada: moto avança conforme a rolagem */
  (() => {
    const road = $('#road'); if (!road) return;
    const lane = $('.road__lane', road);
    let ticking = false;
    const update = () => {
      const r = lane.getBoundingClientRect();
      const mid = innerHeight * .55;
      const p = Math.min(Math.max((mid - r.top) / r.height, 0), 1);
      lane.style.setProperty('--p', p.toFixed(4));
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update); update();
  })();

  /* contador */
  $$('.count').forEach(el => {
    const to = +el.dataset.to; if (still) return;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const step = now => { const k = Math.min((now - t0) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }).observe(el);
  });

  /* CTA fixo no celular: aparece depois do hero e some na oferta */
  (() => {
    const bar = $('#stickyCta'), hero = $('.hero'), offer = $('#oferta');
    let pastHero = false, atOffer = false;
    const sync = () => bar.classList.toggle('is-on', pastHero && !atOffer);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(hero);
    new IntersectionObserver(([e]) => { atOffer = e.isIntersecting; sync(); }, { threshold: .15 }).observe(offer);
  })();
})();
