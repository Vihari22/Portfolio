/* =========================================================================
   PORTFOLIO SCRIPT
   Organized into small, independent modules — each one is initialised
   once the DOM is ready. No external dependencies.
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  initFooterYear();
  initLinkedInLink();
  initNavToggle();
  initActiveNavOnScroll();
  initScrollReveal();
  initTypedRole();
  initCountUpStats();
  initParticleNetwork();
});

/* -------------------------------------------------------------------------
   Footer year — keeps the copyright line correct without manual edits.
   ------------------------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* -------------------------------------------------------------------------
   LinkedIn link — the resume references a LinkedIn profile without a
   direct URL, so we point to a name search instead of guessing a slug
   (avoids shipping a dead link).
   ------------------------------------------------------------------------- */
function initLinkedInLink() {
  const link = document.getElementById('linkedin-link');
  if (!link) return;
  const query = encodeURIComponent('Vihari Reddy Aleti');
  link.href = `https://www.linkedin.com/search/results/people/?keywords=${query}`;
}

/* -------------------------------------------------------------------------
   Mobile navigation toggle
   ------------------------------------------------------------------------- */
function initNavToggle() {
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the mobile menu whenever a nav link is used
  menu.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------
   Highlight the nav link for whichever section is currently in view.
   ------------------------------------------------------------------------- */
function initActiveNavOnScroll() {
  const links = Array.from(document.querySelectorAll('[data-nav]'));
  if (!links.length) return;

  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const id = `#${entry.target.id}`;
        const matchingLink = links.find((l) => l.getAttribute('href') === id);
        if (!matchingLink) return;
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.remove('is-active'));
          matchingLink.classList.add('is-active');
        }
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* -------------------------------------------------------------------------
   Scroll reveal — fades/slides elements with the `.reveal` class into
   view the first time they enter the viewport, then stops observing them.
   ------------------------------------------------------------------------- */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  // If the user prefers reduced motion, just show everything immediately.
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Small stagger so grids/lists don't all pop at once
          setTimeout(() => entry.target.classList.add('is-visible'), i * 40);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------------------------
   Typed role line in the hero — cycles through the roles most relevant
   to the resume content, typewriter-style.
   ------------------------------------------------------------------------- */
function initTypedRole() {
  const el = document.getElementById('typed-role');
  if (!el) return;

  const roles = [
    'Data Analyst',
    'Analytics Engineer',
    'BI & Dashboard Developer',
    'SQL + Python Problem Solver',
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    el.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const TYPE_SPEED = 55;
  const DELETE_SPEED = 30;
  const HOLD_TIME = 1600;

  function tick() {
    const current = roles[roleIndex];

    if (!deleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(tick, HOLD_TIME);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
      setTimeout(tick, DELETE_SPEED);
    }
  }

  setTimeout(tick, 800);
}

/* -------------------------------------------------------------------------
   Count-up animation for the hero stat strip. Numbers animate from 0 to
   their target once the strip scrolls into view.
   ------------------------------------------------------------------------- */
function initCountUpStats() {
  const stats = document.querySelectorAll('.hero__stat dd[data-count]');
  if (!stats.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animate = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out cubic for a natural deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  stats.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------------------------
   Ambient particle / node-network background.
   Draws softly drifting nodes and connects nearby ones with faint lines —
   a visual stand-in for the "data relationships" theme of the site.
   Pauses off-screen and respects reduced-motion preference.
   ------------------------------------------------------------------------- */
function initParticleNetwork() {
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');

  let width, height, nodes;
  let animationId = null;

  const NODE_COLOR = 'rgba(0, 229, 199, 0.55)';
  const LINK_COLOR = 'rgba(124, 92, 255, 0.18)';
  const LINK_DISTANCE = 140;

  function resize() {
    width = canvas.width = canvas.offsetWidth * devicePixelRatio;
    height = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }

  function createNodes() {
    // Density scales gently with screen area, capped for performance
    const count = Math.min(70, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 22000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25 * devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.25 * devicePixelRatio,
      r: (Math.random() * 1.4 + 0.6) * devicePixelRatio,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    // Move nodes and wrap around edges
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0) n.x = width;
      if (n.x > width) n.x = 0;
      if (n.y < 0) n.y = height;
      if (n.y > height) n.y = 0;
    }

    // Draw links between nearby nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DISTANCE * devicePixelRatio) {
          ctx.strokeStyle = LINK_COLOR;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 1 - dist / (LINK_DISTANCE * devicePixelRatio);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // Draw nodes on top of links
    ctx.fillStyle = NODE_COLOR;
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    animationId = requestAnimationFrame(step);
  }

  function start() {
    resize();
    createNodes();
    if (!prefersReducedMotion) {
      if (animationId) cancelAnimationFrame(animationId);
      step();
    } else {
      // Draw a single static frame instead of animating
      step_once();
    }
  }

  function step_once() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = NODE_COLOR;
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Pause the animation when the tab isn't visible to save CPU/battery
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    } else if (!document.hidden && !prefersReducedMotion && !animationId) {
      step();
    }
  });

  window.addEventListener('resize', () => {
    resize();
    createNodes();
  });

  start();
}
