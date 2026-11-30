// Auces Meliorators v3: Lenis smooth scroll + GSAP ScrollTrigger animācijas.
// Bez JS vai ar "reduced motion" viss saturs ir redzams uzreiz.
(function () {
  const root = document.documentElement;

  // Mobilā izvēlne
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('izvelne');
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); } });

  const motion = root.classList.contains('motion') && window.gsap && window.ScrollTrigger;
  if (!motion) { const i = document.querySelector('.intro'); if (i) i.remove(); return; }

  gsap.registerPlugin(ScrollTrigger);

  // Gluda ritināšana
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const el = document.querySelector(a.getAttribute('href'));
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -90 }); }
    }));
  }

  // Navigācija: paslēpjas ritinot uz leju, parādās ritinot uz augšu
  const navWrap = document.querySelector('.nav-wrap');
  let lastY = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const y = self.scroll();
      navWrap.classList.toggle('hide', y > lastY && y > 200 && !nav.classList.contains('open'));
      lastY = y;
    }
  });

  // Virsrakstu rindas: katru rindu ietin, lai tā izslīd no maskas
  document.querySelectorAll('[data-split] .line').forEach((line) => {
    line.innerHTML = '<span class="li">' + line.innerHTML + '</span>';
  });

  // Paziņojums: sadala vārdos
  const fill = document.querySelector('[data-fill]');
  if (fill) fill.innerHTML = fill.textContent.trim().split(/\s+/).map((w) => '<span class="fw">' + w + '</span>').join(' ');

  // Sākuma stāvokļi
  gsap.set('[data-split] .li', { yPercent: 115 });
  gsap.set('[data-reveal]', { autoAlpha: 0, y: 32 });
  gsap.set('[data-unveil]', { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set('[data-unveil] img', { scale: 1.25 });

  // Ievads + hero
  const hero = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  hero.from('.hero', { scale: .94, borderRadius: 60, duration: 1.4 })
      .from('.hero-media img', { scale: 1.3, duration: 1.8 }, 0)
      .to('.hero [data-split] .li', { yPercent: 0, duration: 1.2, stagger: .09 }, .15)
      .to('.hero [data-reveal]', { autoAlpha: 1, y: 0, duration: 1, stagger: .1 }, .5)
      .from('.nav-pill', { y: -80, autoAlpha: 0, duration: 1 }, .3);

  const intro = document.querySelector('.intro');
  const skipIntro = root.classList.contains('no-intro');
  if (skipIntro) {
    hero.play();
  } else {
    try { sessionStorage.setItem('am-intro', '1'); } catch (e) {}
    if (lenis) lenis.stop();
    gsap.timeline()
      .from('.intro-bars span', { scaleY: 0, duration: .55, stagger: .09, ease: 'power3.out' })
      .to('.intro-bars', { y: -40, autoAlpha: 0, duration: .4, ease: 'power2.in' }, '+=.15')
      .to(intro, { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }, '-=.1')
      .add(() => hero.play(), '-=.55')
      .add(() => { intro.remove(); if (lenis) lenis.start(); });
  }

  // Hero foto parallakse
  gsap.to('.hero-media img', {
    yPercent: 12, scale: 1.08, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Pārējie virsraksti
  document.querySelectorAll('[data-split]').forEach((h) => {
    if (h.closest('.hero')) return;
    gsap.to(h.querySelectorAll('.li'), {
      yPercent: 0, duration: 1.1, stagger: .08, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 85%' }
    });
  });

  // Fade-up
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.to(el, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // Vārdi aizpildās ritinot
  if (fill) {
    gsap.fromTo(fill.querySelectorAll('.fw'), { opacity: .16 }, {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: fill, start: 'top 80%', end: 'bottom 45%', scrub: true }
    });
  }

  // Skaitītāji
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count, o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, {
      v: end, duration: 2, ease: 'power3.out',
      onUpdate: () => { el.textContent = Math.round(o.v); },
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  // Kāršu krāvums: iepriekšējā karte saraujas, kad nākamā uzbrauc virsū
  const cards = gsap.utils.toArray('.card');
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: .93, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true }
    });
  });

  // Attēlu atsegšana
  gsap.utils.toArray('[data-unveil]').forEach((el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' })
      .to(el.querySelector('img'), { scale: 1, duration: 1.6, ease: 'expo.out' }, .2);
  });

  // Footer vārdzīme
  gsap.from('.wordmark', {
    yPercent: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.wordmark', start: 'top 95%' }
  });

  // Magnētiskās pogas (tikai ar peli)
  if (matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' });
      const yTo = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .25);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  // Attēli ielādējas vēlāk: pārrēķina pozīcijas
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
