// Motion for joshuasol.com/work and the project pages. Same rules as the home page: native scroll, and every scroll
// effect is a pure function of scroll position, so it plays backwards on the way up and is in the
// right state after a refresh. Load-time entrances run once. Reduced motion shows everything in place.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];

// ---- load entrances (header hairline, headline lines, intro words, project name letters)
const intro = $('[data-words]');
if (intro) {
  const words = (intro.textContent ?? '').trim().split(/\s+/);
  intro.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w;
    s.style.transitionDelay = `${0.35 + i * 0.022}s`;
    intro.append(s, ' ');
  });
}
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('ready')));

// Split a heading into masked words (.hw from site.css) for scroll-scrubbed reveals.
function splitWords(el: HTMLElement): HTMLElement[] {
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.textContent = '';
  return words.map((w) => {
    const o = document.createElement('span');
    o.className = 'hw';
    const i = document.createElement('span');
    i.textContent = w;
    o.appendChild(i);
    el.append(o, ' ');
    return i;
  });
}

// Progress for a section near the end of the page: 0 as it enters, 1 at `span` of the screen,
// or at the bottom of the page if the page ends before that.
function endProgress(el: HTMLElement, span: number): number {
  const vh = innerHeight;
  const top = el.getBoundingClientRect().top;
  const left = document.documentElement.scrollHeight - vh - scrollY; // scroll still available
  const finalTop = top - left;
  return clamp((vh - top) / Math.max(1, Math.min(vh * span, vh - finalTop)));
}

// ---- hero drift
const drift = $$('[data-drift]');

// ---- work cards: outline draws, bar wipes, screenshot resolves from pixels
type Px = HTMLSpanElement & { t: number };
type Card = { el: HTMLElement; win: HTMLElement; bar: HTMLElement; edges: HTMLElement[]; px: Px[]; last: number; timed?: boolean; focused?: boolean };
const cards: Card[] = $$('[data-boot]').map((win) => {
  const g = document.createElement('div');
  g.className = 'pxg';
  g.setAttribute('aria-hidden', 'true');
  const px: Px[] = [];
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('span') as Px;
    const row = Math.floor(i / 10);
    s.t = 0.4 + row * 0.04 + Math.random() * 0.2; // last pixel clears by p = 0.96
    g.appendChild(s);
    px.push(s);
  }
  win.appendChild(g);
  return {
    el: win.closest('.card') as HTMLElement,
    win,
    bar: $('.cw-bar', win) as HTMLElement,
    edges: ['t', 'r', 'b', 'l'].map((k) => $(`.edge.${k}`, win) as HTMLElement),
    px,
    last: -1,
  };
});
function bootCard(c: Card, p: number) {
  const q = Math.round(p * 200) / 200;
  if (q === c.last) return;
  c.last = q;
  c.edges.forEach((e, i) => {
    const k = ease(seg(q, i * 0.09, i * 0.09 + 0.12));
    e.style.transform = i % 2 ? `scaleY(${k})` : `scaleX(${k})`;
  });
  const bk = easeIO(seg(q, 0.3, 0.5));
  c.bar.style.clipPath = `inset(0 ${(1 - bk) * 100}% 0 0)`;
  for (const s of c.px) s.style.transform = `scale(${1 - clamp((q - s.t) / 0.16)})`;
  c.win.style.borderColor = q >= 1 ? 'var(--ink)' : 'transparent';
}

// Hover preview: the window scrolls down that site's full page. Loaded on first hover only.
if (finePointer && !reduce) {
  cards.forEach(({ el }) => {
    const full = $<HTMLImageElement>('.cw-full', el);
    const view = $('.cw-view', el);
    if (!full || !view) return;
    let over = false;
    const run = () => {
      if (!over || !full.complete || !full.naturalHeight) return;
      const dist = Math.max(0, full.offsetHeight - view.offsetHeight);
      full.style.transition = `opacity .25s, transform ${Math.max(2, dist / 260)}s cubic-bezier(.45,0,.55,1) .35s`;
      full.style.transform = `translateY(${-dist}px)`;
    };
    full.addEventListener('load', () => {
      full.classList.add('ok');
      run();
    });
    el.addEventListener('pointerenter', () => {
      over = true;
      if (!full.src) full.src = full.dataset.src ?? '';
      run();
    });
    el.addEventListener('pointerleave', () => {
      over = false;
      full.style.transition = 'opacity .25s, transform .6s cubic-bezier(.2,.9,.2,1)';
      full.style.transform = 'translateY(0)';
    });
  });
}

// ---- archive scan line
const atable = $('#atable');
const scan = $('#scan');
const arows = $$('.arow');

// ---- closing CTA: pixel flood, then the headline sets in word by word
type Col = HTMLSpanElement & { o: number };
const cta = $('#cta');
const flood = $('#flood');
const cols: Col[] = [];
if (flood) {
  for (let i = 0; i < 24; i++) {
    const s = document.createElement('span') as Col;
    s.o = (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.25 + Math.random() * 0.15;
    flood.appendChild(s);
    cols.push(s);
  }
}
const ctaH = $('[data-scrub-words]');
const ctaWords = ctaH ? splitWords(ctaH) : [];

// ---- project page
const widen = $('[data-widen]');
const aboutSec = $('.d-about');
const aboutWords = aboutSec ? splitWords($('.split-h', aboutSec) as HTMLElement) : [];
const drows = $$('.d-row');
const pars = $$('[data-par]');
const next = $('.d-next');

function frame() {
  const vh = innerHeight;

  drift.forEach((d) => {
    const k = reduce ? 0 : clamp(scrollY / (vh * 0.8));
    d.style.transform = k ? `translateY(${-k * 60}px)` : '';
    d.style.opacity = String(1 - k * 0.5);
  });

  // cards: 0 as the window's top enters the bottom of the screen, 1 once it is well inside
  for (const c of cards) {
    if (c.timed) continue;
    const r = c.win.getBoundingClientRect();
    if (r.top > vh + 40 && c.last === 0) continue;
    bootCard(c, reduce || c.focused ? 1 : clamp((vh - r.top) / (vh * 0.3)));
  }

  if (atable && scan) {
    const tr = atable.getBoundingClientRect();
    const sp = reduce ? 1 : clamp((vh * 0.72 - tr.top) / tr.height);
    scan.style.transform = `translateY(${sp * tr.height}px)`;
    scan.style.opacity = sp > 0 && sp < 1 ? '1' : '0';
    arows.forEach((row) =>
      row.classList.toggle('on', sp >= 1 || row.offsetTop + 24 < sp * tr.height || row.matches(':focus-within')),
    );
  }

  if (cta) {
    const f = reduce ? 1 : endProgress(cta, 0.8);
    const h = cta.offsetHeight;
    cols.forEach((c) => {
      const k = clamp((f - c.o) / 0.45);
      c.style.height = Math.round(((1 - easeIO(k)) * h) / 40) * 40 + 'px';
    });
    ctaWords.forEach((w, i) => {
      const k = ease(seg(f, 0.5 + i * 0.06, 0.75 + i * 0.06));
      w.style.transform = `translateY(${(1 - k) * 105}%)`;
    });
  }

  if (widen) {
    const r = widen.getBoundingClientRect();
    const k = reduce ? 1 : ease(clamp((vh - r.top) / (vh * 0.9)));
    widen.style.transform = k >= 1 ? '' : `scale(${0.94 + 0.06 * k})`;
  }

  if (aboutSec) {
    const ab = aboutSec.getBoundingClientRect();
    const pa = reduce ? 1 : clamp((vh - ab.top) / (vh * 0.75));
    aboutWords.forEach((w, i) => {
      const k = ease(seg(pa, 0.05 + i * 0.04, 0.35 + i * 0.04));
      w.style.transform = `translateY(${(1 - k) * 105}%)`;
    });
    drows.forEach((row, i) => {
      const k = ease(seg(pa, 0.3 + i * 0.15, 0.6 + i * 0.15));
      row.style.setProperty('--k', String(k));
      row.style.opacity = String(0.25 + 0.75 * k);
    });
  }

  if (!reduce && innerWidth > 900) {
    pars.forEach((el) => {
      const r = el.getBoundingClientRect();
      const k = clamp((vh - r.top) / (vh + r.height)) - 0.5;
      el.style.transform = `translateY(${k * Number(el.dataset.par)}px)`;
    });
  }

  if (next) {
    const f = reduce ? 0 : easeIO(endProgress(next, 0.9));
    next.style.setProperty('--f', String(f));
    next.classList.toggle('lit', f > 0.6);
  }
}

let queued = false;
const onScroll = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    frame();
  });
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
// Keyboard users must never land on a half-drawn card.
cards.forEach((c) => {
  c.el?.addEventListener('focusin', () => {
    c.focused = true;
    bootCard(c, 1);
  });
  c.el?.addEventListener('focusout', () => {
    c.focused = false;
  });
});
// Same for archive rows: a focused row is always shown sharp.
arows.forEach((row) => row.addEventListener('focus', () => row.classList.add('on')));
// Cards already on screen when the page opens build in on a short timer instead of waiting for a scroll.
if (!reduce) {
  let order = 0;
  cards.forEach((c) => {
    const top = c.win.getBoundingClientRect().top;
    if (top >= innerHeight * 0.92) return;
    c.timed = true;
    bootCard(c, 0);
    const delay = 450 + order++ * 140;
    const dur = 1300;
    let t0 = 0;
    const step = (t: number) => {
      t0 ||= t;
      const k = clamp((t - t0 - delay) / dur);
      bootCard(c, k);
      if (k < 1) requestAnimationFrame(step);
      // Stays built: these cards sit at the top of the page, so there is nothing to reverse into.
    };
    requestAnimationFrame(step);
  });
}
frame();

export {};

// ---- launch films: a custom player. Without JS the native controls stay. It plays muted while on screen
// (never with reduced motion) until someone turns the sound on or presses play; after that it only pauses
// when scrolled away.
const fmtT = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
$$('[data-fp]').forEach((fp) => {
  const v = $<HTMLVideoElement>('video', fp)!;
  const seek = $<HTMLInputElement>('[data-fp-seek]', fp)!;
  const clock = $('[data-fp-clock]', fp)!, label = $('[data-fp-time]', fp)!;
  const playB = $('[data-fp-play]', fp)!, muteB = $('[data-fp-mute]', fp)!;
  v.controls = false;
  $('[data-fp-ctl]', fp)!.hidden = false;
  let engaged = false, scrubbing = false;
  const sync = () => {
    fp.classList.toggle('playing', !v.paused); fp.classList.toggle('paused', v.paused && engaged);
    fp.classList.toggle('muted', v.muted);
    playB.setAttribute('aria-label', v.paused ? 'Play' : 'Pause');
    muteB.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off'); muteB.setAttribute('aria-pressed', String(!v.muted));
  };
  const tick = () => {
    const d = v.duration || 0, p = d ? v.currentTime / d : 0;
    if (!scrubbing) seek.value = String(Math.round(p * 1000));
    seek.style.setProperty('--p', `${p * 100}%`);
    clock.textContent = `${fmtT(v.currentTime)} / ${fmtT(d)}`; label.textContent = fmtT(d);
  };
  const toggle = () => { engaged = true; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  const withSound = () => { engaged = true; fp.classList.add('heard'); v.muted = false; v.currentTime = 0; v.play().catch(() => {}); };
  ['play', 'pause', 'volumechange'].forEach((e) => v.addEventListener(e, sync));
  ['timeupdate', 'loadedmetadata', 'durationchange'].forEach((e) => v.addEventListener(e, tick));
  $('[data-fp-stage]', fp)!.addEventListener('click', (e) => { if (!(e.target as Element).closest('.fp-snd')) toggle(); });
  $('[data-fp-snd]', fp)!.addEventListener('click', withSound);
  playB.addEventListener('click', toggle);
  muteB.addEventListener('click', () => { if (v.muted && !fp.classList.contains('heard')) return withSound(); engaged = true; v.muted = !v.muted; fp.classList.add('heard'); });
  seek.addEventListener('input', () => { scrubbing = true; const d = v.duration || 0; v.currentTime = (Number(seek.value) / 1000) * d; seek.style.setProperty('--p', `${Number(seek.value) / 10}%`); });
  seek.addEventListener('change', () => { scrubbing = false; });
  $('[data-fp-full]', fp)!.addEventListener('click', () => {
    const stage = $('[data-fp-stage]', fp)! as HTMLElement & { webkitRequestFullscreen?: () => void };
    const iv = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => iv.webkitEnterFullscreen?.());
    else iv.webkitEnterFullscreen?.(); // iPhone Safari only lets the video itself go full screen
  });
  fp.addEventListener('keydown', (e) => {
    if ((e.target as Element).matches('input')) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
    else if (e.key === 'm') muteB.click();
  });
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!engaged) v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.5 }).observe(v);
  } else { engaged = true; }
  sync(); tick();
});
