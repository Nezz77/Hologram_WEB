/* ===================================================
   FUSION 5 — HOLOGRAM ARRAY WEBSITE
   script.js
   =================================================== */

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('load', () => {
  if (!window.location.hash) window.scrollTo(0, 0);
});

// ─── NAV scroll + hamburger ────────────────────────
const nav       = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  nav.classList.toggle('nav--scrolled', window.scrollY > 40);
  if (!CSS.supports('animation-timeline: scroll()')) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    document.documentElement.style.setProperty('--scroll-progress', String(progress));
  }
});

function setMenuOpen(open) {
  navLinks.classList.toggle('is-open', open);
  hamburger.setAttribute('aria-expanded', String(open));
}
hamburger.addEventListener('click', () => {
  setMenuOpen(hamburger.getAttribute('aria-expanded') !== 'true');
});
navLinks.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => setMenuOpen(false));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    hamburger.focus();
  }
});
document.addEventListener('click', event => {
  if (!nav.contains(event.target)) setMenuOpen(false);
});
window.matchMedia('(min-width: 769px)').addEventListener('change', () => setMenuOpen(false));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ─── PARTICLE CANVAS ──────────────────────────────
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container || reducedMotion.matches) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = container.offsetWidth;
    H = canvas.height = container.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 4;
      this.vy = -(0.3 + Math.random() * 0.5);
      this.vx = (Math.random() - 0.5) * 0.3;
      this.alpha = 0;
      this.targetAlpha = 0.2 + Math.random() * 0.4;
      this.size = 1 + Math.random() * 1.5;
      this.life = 0;
      this.maxLife = 200 + Math.random() * 300;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      const ratio = this.life / this.maxLife;
      if (ratio < 0.1)      this.alpha = this.targetAlpha * (ratio / 0.1);
      else if (ratio > 0.8) this.alpha = this.targetAlpha * ((1 - ratio) / 0.2);
      else                  this.alpha = this.targetAlpha;
      if (this.life > this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,229,255,${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({length: 60}, () => new Particle());
  }

  function loop() {
    if (document.hidden) {
      requestAnimationFrame(loop);
      return;
    }
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  init();
  loop();
})();

// ─── MAIN HEADING PARTICLE EFFECT ─────────────────
(function initTitleParticles() {
  const titleEl = document.getElementById('hero-title');
  if (!titleEl || reducedMotion.matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero__title-particles';
  canvas.setAttribute('aria-hidden', 'true');
  titleEl.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0;
  const pointer = { x: -999, y: -999, active: false };
  const palette = ['0, 229, 255', '158, 245, 255', '124, 77, 255', '255, 255, 255'];

  function resize() {
    W = canvas.width = canvas.offsetWidth || titleEl.offsetWidth + 64;
    H = canvas.height = canvas.offsetHeight || titleEl.offsetHeight + 48;
  }

  class TitleSpark {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x = 24 + Math.random() * Math.max(1, W - 48);
      this.y = initial ? 16 + Math.random() * Math.max(1, H - 32) : H - 16 - Math.random() * 24;
      this.vx = (Math.random() - 0.5) * 0.45;
      this.vy = -(0.2 + Math.random() * 0.55);
      this.size = 0.9 + Math.random() * 1.9;
      this.life = 0;
      this.maxLife = 70 + Math.random() * 90;
      this.rgb = palette[Math.floor(Math.random() * palette.length)];
    }
    update() {
      if (pointer.active) {
        const dx = this.x - pointer.x;
        const dy = this.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 72) {
          const force = (72 - dist) / 72;
          this.vx += (dx / dist) * force * 0.35;
          this.vy += (dy / dist) * force * 0.35;
        }
      }
      this.vx *= 0.98;
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life >= this.maxLife || this.y < 4 || this.x < 4 || this.x > W - 4) {
        this.reset(false);
      }
    }
    draw() {
      const progress = this.life / this.maxLife;
      const alpha = Math.sin(progress * Math.PI) * 0.85;
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.shadowBlur = 8;
      ctx.shadowColor = `rgba(${this.rgb}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.rgb}, ${alpha})`;
      ctx.fill();
      ctx.restore();
    }
  }

  let sparks = [];
  function init() {
    resize();
    sparks = Array.from({ length: 48 }, () => new TitleSpark());
  }

  function loop() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, W, H);
      sparks.forEach(s => { s.update(); s.draw(); });
    }
    requestAnimationFrame(loop);
  }

  titleEl.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  }, { passive: true });
  titleEl.addEventListener('pointerleave', () => { pointer.active = false; });

  window.addEventListener('resize', resize);
  init();
  loop();
})();

// ─── 3D PORTRAIT LOOP -> CONTINUOUS DNA WAVE ──────
(function initDnaScrollParticles() {
  const canvas = document.getElementById('dna-particle-canvas');
  if (!canvas || reducedMotion.matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const orbCore = document.querySelector('.hero__orb-core');
  let W = 0;
  let H = 0;
  let dpr = 1;
  let smoothMorph = 0;
  let time = 0;

  const COUNT = 150;
  const nodes = Array.from({ length: COUNT }, (_, i) => ({
    index: i,
    strand: i % 2,
    t: Math.floor(i / 2) / (COUNT / 2),
    size: 1.4 + (i % 3) * 0.45,
    hue: i % 5 === 0 ? '124, 77, 255' : i % 3 === 0 ? '255, 255, 255' : '0, 229, 255',
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getOrbTarget() {
    if (orbCore && orbCore.offsetParent !== null) {
      const rect = orbCore.getBoundingClientRect();
      return {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        r: rect.width / 2,
        visible: true,
      };
    }
    return {
      cx: W * 0.5,
      cy: H * 0.36,
      r: Math.min(120, W * 0.24),
      visible: false,
    };
  }

  function loop() {
    if (!document.hidden) {
      time += 0.016;
      const scrollY = window.scrollY;
      const targetMorph = Math.min(1, Math.max(0, scrollY / Math.max(360, H * 0.72)));
      smoothMorph += (targetMorph - smoothMorph) * 0.12;
      const ease = smoothMorph * smoothMorph * (3 - 2 * smoothMorph);

      canvas.style.zIndex = ease < 0.35 ? '3' : '1';

      ctx.clearRect(0, 0, W, H);

      const orb = getOrbTarget();
      const loopRadius = orb.r * 1.24;
      const tiltCos = Math.cos(-0.42);
      const tiltSin = Math.sin(-0.42);
      const scrollPhase = scrollY * 0.0055;
      const dnaRadius = Math.min(200, W * 0.18);

      const projected = new Array(COUNT);

      for (let i = 0; i < COUNT; i++) {
        const n = nodes[i];

        // Pose 1: 3D tilted double-ring wrapping around the portrait
        const theta = n.t * Math.PI * 2 + time * 0.55 + n.strand * Math.PI;
        const rx = Math.cos(theta) * loopRadius;
        const ryFlat = Math.sin(theta) * loopRadius * 0.34 + Math.sin(theta * 2 + time * 1.1) * 14;
        const rz = Math.sin(theta) * loopRadius * 0.92;

        const loopX = orb.cx + rx * tiltCos - ryFlat * tiltSin;
        const loopY = orb.cy + rx * tiltSin + ryFlat * tiltCos;
        const loopZ = rz;

        // Pose 2: Continuous DNA-like double helix wave behind page text
        const dnaPhase = n.t * Math.PI * 4 - scrollPhase - time * 0.5 + n.strand * Math.PI;
        const waveSpine = Math.sin(n.t * Math.PI * 2 + scrollPhase * 0.35) * (W * 0.08);
        const dnaX = W * 0.5 + waveSpine + Math.cos(dnaPhase) * dnaRadius;
        const dnaY = n.t * (H + 80) - 40;
        const dnaZ = Math.sin(dnaPhase) * 150;

        // Smooth morph between 3D portrait loop and DNA wave
        const x = loopX + (dnaX - loopX) * ease;
        const y = loopY + (dnaY - loopY) * ease;
        const z = loopZ + (dnaZ - loopZ) * ease;

        const focal = 620;
        const scale = focal / (focal - z);
        const px = W * 0.5 + (x - W * 0.5) * scale;
        const py = H * 0.5 + (y - H * 0.5) * scale;

        projected[i] = { px, py, z, scale, n };
      }

      // Draw DNA base-pair rungs as the wave forms
      if (ease > 0.18) {
        ctx.lineWidth = 1;
        for (let i = 0; i < COUNT; i += 2) {
          const a = projected[i];
          const b = projected[i + 1];
          const avgZ = (a.z + b.z) * 0.5;
          const rungAlpha = Math.min(0.18, (ease - 0.18) * 0.24) * (avgZ > 0 ? 1 : 0.45);
          ctx.strokeStyle = `rgba(0, 229, 255, ${rungAlpha})`;
          ctx.beginPath();
          ctx.moveTo(a.px, a.py);
          ctx.lineTo(b.px, b.py);
          ctx.stroke();
        }
      }

      // Depth-sort back to front for true 3D layering
      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < COUNT; i++) {
        const { px, py, z, scale, n } = projected[i];

        // Occlude particles behind the circular portrait when wrapped in 3D
        if (orb.visible && ease < 0.35 && z < 0) {
          const distToOrb = Math.hypot(px - orb.cx, py - orb.cy);
          if (distToOrb < orb.r * 0.96) continue;
        }

        const depthNorm = Math.min(1, Math.max(0.18, (z + 220) / 420));
        const alpha = (0.22 + depthNorm * 0.72) * (ease > 0.4 ? 0.65 : 1);
        const radius = Math.max(0.7, n.size * scale * (0.75 + depthNorm * 0.45));

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.hue}, ${alpha})`;
        if (z > 30) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(${n.hue}, ${alpha * 0.9})`;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})();

// ─── COUNTER ANIMATION ────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  if (reducedMotion.matches) {
    el.textContent = target.toLocaleString();
    return;
  }
  const dur    = 2000;
  const step   = 16;
  const steps  = dur / step;
  let count    = 0;
  const timer  = setInterval(() => {
    count++;
    const val = Math.min(Math.round(target * (count / steps)), target);
    el.textContent = val.toLocaleString();
    if (count >= steps) clearInterval(timer);
  }, step);
}

// ─── SCROLL REVEAL ────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.glass-card, .section-header, .hero__stat, .timeline__item, .badge, .tag, .about__lead, .about__body').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// Counter trigger
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsEl = document.getElementById('hero-stats');
if (statsEl) counterObserver.observe(statsEl);

// ─── ACTIVE NAV LINK ──────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav__link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinkEls.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.style.color = 'var(--cyan)';
        }
      });
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// ─── HERO ORB image cycle + dissolve/regenerate ───
const orbImg    = document.getElementById('hero-orb-img');
const orbWrapEl = document.querySelector('.hero__orb');
const orbCoreEl = document.querySelector('.hero__orb-core');
const orbImgs   = ['assets/images/hologram1.jpg','assets/images/hologram2.jpg'];
let orbIdx = 0;

const runOrbParticleTransition = (() => {
  if (!orbImg || !orbWrapEl || !orbCoreEl) return () => {};
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__orb-dissolve';
  canvas.setAttribute('aria-hidden', 'true');
  orbWrapEl.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const offscreen = document.createElement('canvas');
  const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
  let particles = [];
  let rafId = 0;

  function sampleOrbParticles(imgSource, mode) {
    const W = orbWrapEl.clientWidth || 460;
    const H = orbWrapEl.clientHeight || 460;
    const coreDiameter = orbCoreEl.clientWidth || 276;
    const coreR = coreDiameter / 2;
    const cx = W / 2;
    const cy = H / 2;
    const offsetX = cx - coreR;
    const offsetY = cy - coreR;
    const list = [];
    let sampled = false;

    if (offCtx && imgSource && imgSource.complete && imgSource.naturalWidth > 0) {
      try {
        const grid = 32;
        offscreen.width = grid;
        offscreen.height = grid;
        offCtx.clearRect(0, 0, grid, grid);
        offCtx.drawImage(imgSource, 0, 0, grid, grid);
        const data = offCtx.getImageData(0, 0, grid, grid).data;
        const step = coreDiameter / grid;

        for (let gy = 0; gy < grid; gy++) {
          for (let gx = 0; gx < grid; gx++) {
            const tx = offsetX + (gx + 0.5) * step;
            const ty = offsetY + (gy + 0.5) * step;
            const dist = Math.hypot(tx - cx, ty - cy);
            if (dist > coreR - 3) continue;

            const i = (gy * grid + gx) * 4;
            const color = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
            const angle = Math.atan2(ty - cy, tx - cx) + (Math.random() - 0.5) * 0.55;
            const spread = coreR * (0.45 + Math.random() * 0.65);

            if (mode === 'dissolve') {
              list.push({
                mode,
                sx: tx,
                sy: ty,
                ex: tx + Math.cos(angle) * spread,
                ey: ty + Math.sin(angle) * spread - 18,
                size: 1.7 + Math.random() * 1.5,
                color,
                delay: (dist / coreR) * 0.16 + Math.random() * 0.08,
              });
            } else {
              list.push({
                mode,
                sx: tx + Math.cos(angle) * spread,
                sy: ty + Math.sin(angle) * spread + 14,
                ex: tx,
                ey: ty,
                size: 1.7 + Math.random() * 1.5,
                color,
                delay: (1 - dist / coreR) * 0.14 + Math.random() * 0.08,
              });
            }
          }
        }
        sampled = true;
      } catch (_) {
        sampled = false;
      }
    }

    if (!sampled) {
      const palette = ['#00e5ff', '#9ef5ff', '#7c4dff', '#ffffff'];
      for (let i = 0; i < 180; i++) {
        const r = Math.sqrt(Math.random()) * (coreR - 6);
        const a = Math.random() * Math.PI * 2;
        const tx = cx + Math.cos(a) * r;
        const ty = cy + Math.sin(a) * r;
        const spread = coreR * (0.45 + Math.random() * 0.6);
        list.push({
          mode,
          sx: mode === 'dissolve' ? tx : tx + Math.cos(a) * spread,
          sy: mode === 'dissolve' ? ty : ty + Math.sin(a) * spread,
          ex: mode === 'dissolve' ? tx + Math.cos(a) * spread : tx,
          ey: mode === 'dissolve' ? ty + Math.sin(a) * spread : ty,
          size: 1.8 + Math.random() * 1.6,
          color: palette[i % palette.length],
          delay: Math.random() * 0.15,
        });
      }
    }
    return list;
  }

  function animatePhase(list, durationMs, onDone) {
    if (!ctx) {
      if (onDone) onDone();
      return;
    }
    const W = orbWrapEl.clientWidth || 460;
    const H = orbWrapEl.clientHeight || 460;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = list;
    const start = performance.now();
    if (rafId) cancelAnimationFrame(rafId);

    function frame(now) {
      const raw = Math.min(1, (now - start) / durationMs);
      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        const local = Math.min(1, Math.max(0, (raw - p.delay) / (1 - p.delay)));
        const ease = p.mode === 'dissolve'
          ? 1 - Math.pow(1 - local, 3)
          : 1 - Math.pow(1 - local, 3);

        const x = p.sx + (p.ex - p.sx) * ease;
        const y = p.sy + (p.ey - p.sy) * ease;
        const alpha = p.mode === 'dissolve'
          ? Math.max(0, (1 - local) * 0.95)
          : Math.sin(local * Math.PI * 0.85) * 0.95;
        const radius = p.mode === 'dissolve'
          ? Math.max(0.4, p.size * (1 - local * 0.65))
          : Math.max(0.6, p.size * (0.55 + local * 0.55));

        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (raw < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        rafId = 0;
        if (onDone) onDone();
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  return function switchTo(nextSrc) {
    // Phase 1: Dissolve current image out past the round border
    const dissolveList = sampleOrbParticles(orbImg, 'dissolve');
    orbImg.style.opacity = '0';
    orbImg.style.transform = 'scale(1.04)';
    orbImg.style.filter = 'blur(4px)';

    const preload = new Image();
    preload.src = nextSrc;

    animatePhase(dissolveList, 620, () => {
      // Phase 2: Regenerate next image from particles converging into the orb
      const beginRegenerate = () => {
        const regenList = sampleOrbParticles(preload, 'regenerate');
        orbImg.src = nextSrc;
        orbImg.style.transform = 'scale(0.97)';
        orbImg.style.filter = 'blur(2px)';
        animatePhase(regenList, 680);
        requestAnimationFrame(() => {
          orbImg.style.opacity = '1';
          orbImg.style.transform = 'scale(1)';
          orbImg.style.filter = 'blur(0px)';
        });
      };

      if (preload.complete) {
        beginRegenerate();
      } else {
        preload.onload = beginRegenerate;
        preload.onerror = beginRegenerate;
      }
    });
  };
})();

setInterval(() => {
  if (!orbImg || document.hidden || reducedMotion.matches) return;
  orbIdx = (orbIdx + 1) % orbImgs.length;
  runOrbParticleTransition(orbImgs[orbIdx]);
}, 4400);

// ─── AMBIENT HOLOGRAPHIC CURSOR GLOW ──────────────
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion.matches) {
  let glowRaf = 0;
  window.addEventListener('pointermove', (e) => {
    if (glowRaf) return;
    glowRaf = requestAnimationFrame(() => {
      document.documentElement.style.setProperty('--mx', e.clientX + 'px');
      document.documentElement.style.setProperty('--my', e.clientY + 'px');
      glowRaf = 0;
    });
  }, { passive: true });
}

console.log('%cFUSION 5 · HOLOGRAM ARRAY', 'color:#00e5ff;font-family:monospace;font-size:16px;font-weight:bold;');
console.log('%cBuilt with precision. Engineered to display.', 'color:#8a9295;font-family:monospace;font-size:11px;');
