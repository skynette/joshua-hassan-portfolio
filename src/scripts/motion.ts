// Scroll-scrubbed motion for the home page. Native scroll, no scroll-jacking.
// Every scroll effect is a pure function of scroll position, so it reverses when scrolling up
// and lands in the right state after a refresh. Reduced motion shows everything in place.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => innerWidth > 900;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll(s)] as T[];
const H = 56; // sticky header height

// ---- clock: the visitor's own local time
const clock = $('#clock');
const tick = () => {
  clock.textContent =
    'Digital nomad / Working worldwide / Your time ' +
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
tick();
setInterval(tick, 15000);

// ---- hero: windows sit in home slots; drag, rearrange, reset
const board = $('#board');
const wins = $$('.win');
let z = 10;
const place = (w: HTMLElement, [l, t, wd]: number[]) => {
  const b = board.getBoundingClientRect();
  const W = (b.width * wd) / 100;
  const Hh = W * 0.69;
  w.style.width = W + 'px';
  w.style.height = Hh + 'px';
  w.style.left = Math.min(b.width - W - 6, (b.width * l) / 100) + 'px';
  w.style.top = Math.min(b.height - Hh - 6, (b.height * t) / 100) + 'px';
};
const home = () => wins.forEach((w) => place(w, (w.dataset.home ?? '0,0,40').split(',').map(Number)));
home();
addEventListener('resize', home);
$('#reset').addEventListener('click', home);
$('#shuffle').addEventListener('click', () => {
  const b = board.getBoundingClientRect();
  wins.forEach((w) => {
    const r = w.getBoundingClientRect();
    w.style.left = Math.random() * (b.width - r.width - 12) + 6 + 'px';
    w.style.top = 50 + Math.random() * (b.height - r.height - 60) + 'px';
    w.style.zIndex = String(++z);
  });
});
wins.forEach((w) =>
  w.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    w.setPointerCapture(e.pointerId);
    w.classList.add('drag');
    w.style.zIndex = String(++z);
    const b = board.getBoundingClientRect();
    const s = w.getBoundingClientRect();
    const ox = e.clientX - s.left;
    const oy = e.clientY - s.top;
    const mv = (ev: PointerEvent) => {
      w.style.left = clamp(ev.clientX - b.left - ox, 0, b.width - s.width) + 'px';
      w.style.top = clamp(ev.clientY - b.top - oy, 0, b.height - s.height) + 'px';
    };
    const up = () => {
      w.classList.remove('drag');
      w.removeEventListener('pointermove', mv);
      w.removeEventListener('pointerup', up);
      w.removeEventListener('pointercancel', up);
    };
    w.addEventListener('pointermove', mv);
    w.addEventListener('pointerup', up);
    w.addEventListener('pointercancel', up);
  }),
);
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('ready')));

// ---- numbers: a pixel grid over each colour block, eaten away by scroll; figures count with it
type Px = HTMLSpanElement & { t: number };
const pxs: Px[] = [];
$$('.cell').forEach((c, ci) => {
  const g = document.createElement('div');
  g.className = 'px';
  g.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('span') as Px;
    const row = Math.floor(i / 8);
    s.t = ci * 0.1 + (9 - row) * 0.03 + Math.random() * 0.24;
    g.appendChild(s);
    pxs.push(s);
  }
  c.appendChild(g);
});
type Num = HTMLElement & { v?: number };
const nums = $$<Num>('.num');
const setNum = (el: Num, k: number) => {
  const to = Number(el.dataset.to);
  const from = Number(el.dataset.from ?? 0);
  const v = Math.round(from + (to - from) * ease(k));
  if (el.v !== v) {
    el.v = v;
    el.innerHTML = (el.dataset.prefix ?? '') + v + (el.dataset.suffix ?? '');
  }
};

// ---- about: split the left side into words; everything is scrubbed by scroll
function split(el: Element, cls: 'hw' | 'pw'): HTMLElement[] {
  const words: HTMLElement[] = [];
  const walk = (n: Node) => {
    [...n.childNodes].forEach((c) => {
      if (c.nodeType === Node.TEXT_NODE) {
        const f = document.createDocumentFragment();
        (c.textContent ?? '').split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) {
            f.appendChild(document.createTextNode(t));
            return;
          }
          const o = document.createElement('span');
          o.className = cls;
          if (cls === 'hw') {
            const i = document.createElement('span');
            i.textContent = t;
            o.appendChild(i);
            words.push(i);
          } else {
            o.textContent = t;
            words.push(o);
          }
          f.appendChild(o);
        });
        (c as ChildNode).replaceWith(f);
      } else walk(c);
    });
  };
  walk(el);
  return words;
}
const hWords = split($('.split-h'), 'hw');
const pWords = $$('.split-p').flatMap((p) => split(p, 'pw'));
const scrib = $<SVGPathElement>('.scribble path');
const panel = $('#panel');
const prow = $$('#pbody .row');
const aboutCtas = $('#aboutCtas');
const about = $('#about');

// ---- experience: scan line + date scramble
type DateEl = HTMLElement & { final: string; raf?: number };
const rows = $$('.trow');
const scan = $('#scan');
const table = $('#table');
const glyphs = '0123456789ABCDEFGHJKLMNPRSTUVWXYZ/';
rows.forEach((r) => {
  const d = r.querySelector('.d') as DateEl;
  d.final = d.textContent ?? '';
});
function scramble(el: DateEl) {
  if (reduce) return;
  if (el.raf) cancelAnimationFrame(el.raf);
  let f = 0;
  const run = () => {
    f++;
    el.textContent = el.final
      .split('')
      .map((ch, i) => (ch === ' ' || i < f * 1.6 ? ch : glyphs[(Math.random() * glyphs.length) | 0]))
      .join('');
    if (f * 1.6 < el.final.length) el.raf = requestAnimationFrame(run);
    else el.textContent = el.final;
  };
  run();
}

// ---- contact: stepped pixel flood
type Col = HTMLSpanElement & { o: number };
const flood = $('#flood');
const cols: Col[] = [];
const form = $('#form');
const contact = $('#contact');
for (let i = 0; i < 24; i++) {
  const s = document.createElement('span') as Col;
  s.o = (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.25 + Math.random() * 0.15;
  flood.appendChild(s);
  cols.push(s);
}

// ---- work: the hero's Tender window flies into the feature slot, then the pinned scenes
const shot = $('#shot');
const shotIn = $('#shotIn');
const heroMain = $('#heroMain');
const side = $('#side');
const workHead = $('#work .head');
const imgs = $$('.imgs img');
const projs = $$('.proj');
const plinks = $$<HTMLAnchorElement>('#plist a[data-i]');
const wTrack = $('#work .track');
const N = projs.length;
const pad = (n: number) => String(n).padStart(2, '0');
const meta = plinks.map((a, i) => ({
  host: projs[i].querySelector('a')?.getAttribute('href')?.replace('https://', '') ?? '',
  color: a.style.getPropertyValue('--c'),
}));
const wipe = $('#wipe');
const shotLink = $<HTMLAnchorElement>('#shotLink');
const details = projs.map((p) => p.querySelector<HTMLAnchorElement>('a[href^="/work/"]')?.getAttribute('href') ?? '/work');
let scene = 0;
function setScene(i: number) {
  if (i === scene) return;
  scene = i;
  imgs.forEach((m, k) => m.classList.toggle('on', k === i));
  projs.forEach((p, k) => {
    p.classList.toggle('on', k === i);
    p.querySelectorAll('a').forEach((a) => (a.tabIndex = k === i ? 0 : -1));
  });
  plinks.forEach((a, k) => a.classList.toggle('on', k === i));
  // Name the window after the project on show, so opening its page grows this window into the page's big shot.
  shotIn.style.viewTransitionName = `shot-${details[i].split('/').pop()}`;
  shotLink.href = details[i];
  $('#shotBar').style.background = meta[i].color;
  $('#shotUrl').textContent = meta[i].host;
  $('#shotNum').textContent = `${pad(i + 1)} / ${pad(N)}`;
  $('#work-k').textContent = `Selected work, ${pad(i + 1)} of ${pad(N)}`;
  wipe.style.setProperty('--c', meta[i].color);
  wipe.classList.remove('go');
  void wipe.offsetWidth;
  if (!reduce) wipe.classList.add('go');
}
const scrollIntoTrack = (track: HTMLElement, frac: number) => {
  const r = track.getBoundingClientRect();
  const span = track.offsetHeight - innerHeight + H;
  scrollTo({ top: scrollY + r.top - H + span * frac, behavior: reduce ? 'auto' : 'smooth' });
};
plinks.forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (!wide() || reduce) return setScene(Number(a.dataset.i));
    scrollIntoTrack(wTrack, Number(a.dataset.i) / N + 0.1);
  }),
);

// ---- approach
const apTrack = $('#approach .track');
const segs = $$('.seg');
const mods = $$('.mod');
const apProg = $('#ap-prog');
mods.forEach((m, i) =>
  m.addEventListener('click', () => {
    if (!wide() || reduce) return;
    scrollIntoTrack(apTrack, i / 3 + 0.16);
  }),
);

function frame() {
  const vh = innerHeight;

  // work fly-in, then scenes
  const wr = wTrack.getBoundingClientRect();
  if (wide() && !reduce) {
    const start = scrollY + wr.top - H;
    const p = clamp(scrollY / Math.max(1, start));
    const e = easeIO(p);
    const hr = heroMain.getBoundingClientRect();
    const sr = shot.getBoundingClientRect();
    const s = hr.width / sr.width;
    const dx = hr.left - sr.left;
    const dy = hr.top - sr.top;
    shotIn.style.transform = p >= 1 ? 'none' : `translate(${dx * (1 - e)}px,${dy * (1 - e)}px) scale(${s + (1 - s) * e})`;
    shotIn.style.opacity = p <= 0 ? '0' : '1';
    heroMain.style.visibility = p <= 0 ? 'visible' : 'hidden';
    const fade = String(seg(p, 0.55, 1));
    side.style.opacity = fade;
    workHead.style.opacity = fade;
    const q = clamp((H - wr.top) / (wTrack.offsetHeight - vh + H));
    setScene(p < 1 ? 0 : Math.min(N - 1, Math.floor(q * N)));
  } else {
    shotIn.style.transform = 'none';
    shotIn.style.opacity = '1';
    heroMain.style.visibility = 'visible';
    side.style.opacity = '1';
    workHead.style.opacity = '1';
  }

  // numbers: pixels and counters both follow scroll
  const nr = $('#numbers').getBoundingClientRect();
  const r = reduce ? 1 : clamp((vh - nr.top) / (vh * 0.8));
  for (const s of pxs) s.style.transform = `scale(${1 - clamp((r - s.t) / 0.18)})`;
  nums.forEach((el, i) => setNum(el, reduce ? 1 : seg(r, 0.55 + i * 0.05, 0.95 + i * 0.05)));

  // about: 0 when the section enters, 1 when it is fully in view under the header
  const ab = about.getBoundingClientRect();
  const pa = reduce ? 1 : clamp((vh - ab.top) / (vh - H));
  hWords.forEach((w, i) => {
    const k = ease(seg(pa, 0.04 + i * 0.045, 0.3 + i * 0.045));
    w.style.transform = `translateY(${(1 - k) * 105}%)`;
  });
  scrib.style.strokeDashoffset = String(420 * (1 - ease(seg(pa, 0.45, 0.7))));
  pWords.forEach((w, i) => {
    const a = 0.25 + (i / pWords.length) * 0.55;
    w.style.opacity = String(0.16 + 0.84 * seg(pa, a, a + 0.1));
  });
  const ck = seg(pa, 0.8, 0.95);
  aboutCtas.style.opacity = String(ck);
  aboutCtas.style.transform = `translateY(${(1 - ck) * 12}px)`;
  const pk = easeIO(seg(pa, 0.08, 0.42));
  panel.style.clipPath = `inset(0 ${(1 - pk) * 100}% ${(1 - pk) * 100}% 0)`;
  prow.forEach((rw, i) => {
    const k = ease(seg(pa, 0.36 + i * 0.065, 0.48 + i * 0.065));
    rw.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
  });

  // approach steps
  if (wide() && !reduce) {
    const ar = apTrack.getBoundingClientRect();
    const p = clamp((H - ar.top) / (apTrack.offsetHeight - vh + H));
    const a = Math.min(2, Math.floor(p * 3));
    mods.forEach((m, i) => m.classList.toggle('on', i === a));
    segs.forEach((s, i) => {
      s.classList.toggle('on', i === a);
      (s.querySelector('b') as HTMLElement).style.setProperty('--fill', String(i < a ? 1 : i === a ? clamp(p * 3 - a) : 0));
    });
    apProg.textContent = `/ step ${a + 1} of 3`;
  } else {
    mods.forEach((m) => m.classList.add('on'));
  }

  // experience: the scan line follows scroll; only rows above it are in focus
  const tr = table.getBoundingClientRect();
  const sp = reduce ? 1 : clamp((vh * 0.72 - tr.top) / tr.height);
  scan.style.transform = `translateY(${sp * tr.height}px)`;
  scan.style.opacity = sp > 0 && sp < 1 ? '1' : '0';
  rows.forEach((row) => {
    const on = sp >= 1 || row.offsetTop + 24 < sp * tr.height;
    if (on !== row.classList.contains('on')) {
      row.classList.toggle('on', on);
      const d = row.querySelector('.d') as DateEl;
      if (on) scramble(d);
      else {
        if (d.raf) cancelAnimationFrame(d.raf);
        d.textContent = d.final;
      }
    }
  });

  // contact flood, then the form rises; both run backwards on the way up
  const cr = contact.getBoundingClientRect();
  const f = reduce ? 1 : clamp((vh - cr.top) / (vh * 0.85));
  cols.forEach((c) => {
    const k = clamp((f - c.o) / 0.45);
    c.style.height = Math.round(((1 - easeIO(k)) * vh) / 40) * 40 + 'px';
  });
  const fk = ease(seg(f, 0.55, 1));
  form.style.opacity = String(fk);
  form.style.transform = `translateY(${(1 - fk) * 60}px)`;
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
// Keyboard users tabbing into the form should never land on a half-hidden panel.
form.addEventListener('focusin', () => {
  form.style.opacity = '1';
  form.style.transform = 'none';
});
frame();

export {};
