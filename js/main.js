/* ==========================================================================
   Mehr Muhammad Rafay — Portfolio
   Interactivity: theme toggle, pipeline canvas, typed line, counters,
   scroll reveal, nav behavior, spotlight cards, tilt, magnetic buttons,
   copy-to-clipboard toast.
   ========================================================================== */
'use strict';

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse     = window.matchMedia('(pointer: coarse)').matches;

/* ---------- theme manager ---------- */
(function () {
  const root   = document.documentElement;
  const toggle = $('#themeToggle');
  const meta   = $('meta[name="theme-color"]');
  const COLORS = { dark: '#05080f', light: '#f6f8fc' };

  function applyTheme(theme, save) {
    // brief global transition so the switch feels smooth, not jarring
    root.classList.add('theme-anim');
    root.setAttribute('data-theme', theme);
    if (meta) meta.setAttribute('content', COLORS[theme]);
    if (save) localStorage.setItem('theme', theme);
    window.dispatchEvent(new CustomEvent('themechange'));
    setTimeout(() => root.classList.remove('theme-anim'), 420);
  }

  toggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  // follow OS preference live, but only while the user hasn't picked manually
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) applyTheme(e.matches ? 'light' : 'dark', false);
  });
})();

/* ---------- pipeline canvas: animated, mouse-reactive workflow graph ---------- */
(function () {
  const canvas = $('#pipeline');
  const header = $('#top');
  const ctx    = canvas.getContext('2d');
  const dpr    = Math.min(window.devicePixelRatio || 1, 2);
  const LABELS = ['n8n', 'RAG', 'AWS', 'YOLO', 'Docker', 'OpenAI', 'pgvector',
                  'WordPress', 'LangChain', 'Firebase', 'OpenCV', 'Python'];

  let W, H, nodes = [], edges = [], pulses = [];
  let colors = readColors();
  const mouse = { x: 0, y: 0, active: false };

  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      node:       cs.getPropertyValue('--cv-node').trim(),
      pulse:      cs.getPropertyValue('--cv-pulse').trim(),
      edge:       cs.getPropertyValue('--cv-edge').trim(),
      label:      cs.getPropertyValue('--cv-label').trim(),
      halo:       cs.getPropertyValue('--cv-halo').trim(),
      edgeAlpha:  parseFloat(cs.getPropertyValue('--cv-edge-alpha'))  || 0.15,
      labelAlpha: parseFloat(cs.getPropertyValue('--cv-label-alpha')) || 0.85
    };
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth  * dpr;
    H = canvas.height = canvas.offsetHeight * dpr;
    build();
    if (reduceMotion) draw();
  }

  function build() {
    nodes = []; edges = []; pulses = [];
    const count = W / dpr < 700 ? 8 : 12;
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.18 * dpr,
        vy: (Math.random() - 0.5) * 0.18 * dpr,
        r: (3 + Math.random() * 2.5) * dpr,
        label: LABELS[i % LABELS.length]
      });
    }
    for (let i = 0; i < nodes.length; i++) {
      const j = (i + 1 + Math.floor(Math.random() * 3)) % nodes.length;
      if (i !== j) edges.push([i, j]);
    }
    edges.forEach((e, i) => pulses.push({ edge: i, t: Math.random() }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // edges — brighten near the cursor
    edges.forEach(([a, b]) => {
      const n1 = nodes[a], n2 = nodes[b];
      const mx = (n1.x + n2.x) / 2, my = (n1.y + n2.y) / 2 - 40 * dpr;
      let alpha = colors.edgeAlpha;
      if (mouse.active) {
        const d = Math.hypot(mx - mouse.x, my - mouse.y);
        const R = 220 * dpr;
        if (d < R) alpha += (1 - d / R) * 0.22;
      }
      ctx.beginPath();
      ctx.moveTo(n1.x, n1.y);
      ctx.quadraticCurveTo(mx, my, n2.x, n2.y);
      ctx.strokeStyle = `rgba(${colors.edge},${alpha})`;
      ctx.lineWidth = dpr;
      ctx.stroke();
    });

    // data pulses travelling along the edges
    pulses.forEach((p) => {
      p.t += reduceMotion ? 0 : 0.004;
      if (p.t > 1) p.t = 0;
      const [a, b] = edges[p.edge];
      const n1 = nodes[a], n2 = nodes[b];
      const mx = (n1.x + n2.x) / 2, my = (n1.y + n2.y) / 2 - 40 * dpr;
      const t = p.t, u = 1 - t;
      const x = u * u * n1.x + 2 * u * t * mx + t * t * n2.x;
      const y = u * u * n1.y + 2 * u * t * my + t * t * n2.y;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 6 * dpr);
      g.addColorStop(0, `rgba(${colors.pulse},0.9)`);
      g.addColorStop(1, `rgba(${colors.pulse},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 6 * dpr, 0, Math.PI * 2);
      ctx.fill();
    });

    // nodes — drift + gentle repulsion away from the cursor
    ctx.font = `500 ${11.5 * dpr}px 'JetBrains Mono', monospace`;
    nodes.forEach((n) => {
      if (!reduceMotion) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
        if (mouse.active) {
          const dx = n.x - mouse.x, dy = n.y - mouse.y;
          const d = Math.hypot(dx, dy);
          const R = 150 * dpr;
          if (d < R && d > 0.1) {
            const f = (1 - d / R) * 1.1 * dpr;
            n.x += (dx / d) * f;
            n.y += (dy / d) * f;
          }
        }
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${colors.node},0.8)`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + 4 * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${colors.node},0.3)`;
      ctx.lineWidth = dpr;
      ctx.stroke();
      // halo shadow keeps labels legible over any part of the background
      ctx.shadowColor = `rgba(${colors.halo},0.85)`;
      ctx.shadowBlur = 5 * dpr;
      ctx.fillStyle = `rgba(${colors.label},${colors.labelAlpha})`;
      ctx.fillText(n.label, n.x + 10 * dpr, n.y + 4 * dpr);
      ctx.shadowBlur = 0;
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  header.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * dpr;
    mouse.y = (e.clientY - r.top) * dpr;
    mouse.active = true;
  });
  header.addEventListener('pointerleave', () => { mouse.active = false; });

  window.addEventListener('themechange', () => {
    colors = readColors();
    if (reduceMotion) draw();
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  resize();
  if (!reduceMotion) requestAnimationFrame(draw);
})();

/* ---------- typed terminal line ---------- */
(function () {
  const lines = [
    'deploy rag_chatbot --stack langchain+pgvector',
    'n8n run publish_pipeline --target wordpress',
    'python detect.py --model yolo --source camera',
    'docker compose up -d --on aws-lightsail'
  ];
  const el = $('#typed');
  if (reduceMotion) { el.textContent = lines[0]; return; }

  let li = 0, ci = 0, deleting = false;
  (function tick() {
    const line = lines[li];
    el.textContent = line.slice(0, ci);
    if (!deleting) {
      ci++;
      if (ci > line.length) { deleting = true; setTimeout(tick, 2200); return; }
      setTimeout(tick, 42);
    } else {
      ci--;
      if (ci === 0) { deleting = false; li = (li + 1) % lines.length; }
      setTimeout(tick, 16);
    }
  })();
})();

/* ---------- animated stat counters ---------- */
(function () {
  const nums = $$('.stat .num[data-count]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const target = +e.target.dataset.count;
      if (reduceMotion) { e.target.firstChild.textContent = target; return; }
      let cur = 0;
      const step = Math.max(1, Math.round(target / 28));
      const iv = setInterval(() => {
        cur = Math.min(target, cur + step);
        e.target.firstChild.textContent = cur;
        if (cur >= target) clearInterval(iv);
      }, 40);
    });
  }, { threshold: 0.6 });
  nums.forEach((n) => io.observe(n));
})();

/* ---------- scroll reveal with stagger ---------- */
(function () {
  const els = $$('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 70}ms`;
    io.observe(el);
  });
})();

/* ---------- nav: scrolled state, progress, scrollspy, back-to-top ---------- */
(function () {
  const nav      = $('#nav');
  const progress = $('#progress');
  const toTop    = $('#toTop');
  const links    = $$('.nav-links a');
  const sections = $$('section, header');

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 600);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    let current = '';
    sections.forEach((s) => {
      if (y >= s.offsetTop - 140) current = s.id;
    });
    links.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // mobile menu
  const burger = $('#hamburger');
  const menu   = $('#navLinks');
  function closeMenu() {
    menu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  links.forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
})();

/* ---------- spotlight glow that follows the cursor across cards ---------- */
(function () {
  if (isCoarse) return;
  $$('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();

/* ---------- 3D tilt on the avatar frame ---------- */
(function () {
  if (isCoarse || reduceMotion) return;
  const frame = $('#avatarFrame');
  const MAX = 9; // degrees

  frame.addEventListener('pointerenter', () => { frame.style.animation = 'none'; });
  frame.addEventListener('pointermove', (e) => {
    const r = frame.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width  - 0.5;
    const py = (e.clientY - r.top)  / r.height - 0.5;
    frame.style.transform =
      `perspective(700px) rotateY(${px * MAX}deg) rotateX(${-py * MAX}deg) scale(1.02)`;
  });
  frame.addEventListener('pointerleave', () => {
    frame.style.transform = '';
    frame.style.animation = '';
  });
})();

/* ---------- magnetic buttons ---------- */
(function () {
  if (isCoarse || reduceMotion) return;
  $$('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12 - 2}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
})();

/* ---------- about terminal: commands type themselves on scroll ---------- */
(function () {
  const term = $('#aboutTerminal');
  if (!term) return;
  const blocks = $$('.term-block', term);
  const end = $('.term-end', term);

  function finishInstantly() {
    blocks.forEach((b) => {
      $('.cmd', b).textContent = $('.cmd', b).dataset.cmd;
      b.classList.add('done');
    });
    end.classList.add('show');
  }

  if (reduceMotion) { finishInstantly(); return; }
  term.classList.add('armed');

  function typeBlock(i) {
    if (i >= blocks.length) { end.classList.add('show'); return; }
    const block = blocks[i];
    const cmdEl = $('.cmd', block);
    const text = cmdEl.dataset.cmd;
    block.classList.add('typing');
    let c = 0;
    (function step() {
      cmdEl.textContent = text.slice(0, c);
      c++;
      if (c <= text.length) { setTimeout(step, 34); return; }
      block.classList.remove('typing');
      block.classList.add('done');
      setTimeout(() => typeBlock(i + 1), 340);
    })();
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setTimeout(() => typeBlock(0), 250);
    });
  }, { threshold: 0.3 });
  io.observe(term);
})();

/* ---------- experience timeline: scroll-drawn line + staggered bullets ---------- */
(function () {
  const timeline = $('#timeline');
  if (!timeline) return;
  const fill  = $('.timeline-fill', timeline);
  const items = $$('.t-item', timeline);
  const cards = $$('.t-card', timeline);

  if (reduceMotion) {
    fill.style.height = 'calc(100% - 12px)';
    items.forEach((it) => it.classList.add('lit'));
    return;
  }

  cards.forEach((card) => {
    card.classList.add('anim');
    $$('li', card).forEach((li, i) => { li.style.transitionDelay = `${120 + i * 90}ms`; });
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.18 });
  cards.forEach((c) => io.observe(c));

  // the gradient line grows toward whatever is ~2/3 down the viewport
  function update() {
    const rect = timeline.getBoundingClientRect();
    const total = rect.height - 12;
    const progress = Math.min(Math.max(window.innerHeight * 0.7 - rect.top - 6, 0), total);
    fill.style.height = progress + 'px';
    items.forEach((item) => {
      const dotY = item.getBoundingClientRect().top - rect.top + 9;
      item.classList.toggle('lit', progress >= dotY);
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ---------- copy email + toast ---------- */
(function () {
  const btn   = $('#copyEmail');
  const toast = $('#toast');
  let hideTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // clipboard API unavailable (e.g. file:// in some browsers) — fallback
      const ta = document.createElement('textarea');
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    btn.classList.add('copied');
    showToast('Email copied to clipboard ✓');
    setTimeout(() => btn.classList.remove('copied'), 2200);
  });
})();

/* ---------- footer year ---------- */
$('#year').textContent = new Date().getFullYear();
