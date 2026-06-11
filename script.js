// =============================================
// NAVBAR SCROLL
// =============================================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// =============================================
// HAMBURGER MENU
// =============================================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
  });
});

document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
  }
});

// =============================================
// PARTICLE CANVAS (desktop only — saves battery on mobile)
// =============================================
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  if (window.innerWidth < 768) { canvas.style.display = 'none'; return; }
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];
  const COUNT = 55;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function createParticle() {
    return {
      x: rand(0, W),
      y: rand(0, H),
      r: rand(0.8, 2.2),
      dx: rand(-0.25, 0.25),
      dy: rand(-0.35, -0.05),
      alpha: rand(0.08, 0.35),
      dAlpha: rand(0.002, 0.006),
      fadeIn: true,
    };
  }

  for (let i = 0; i < COUNT; i++) particles.push(createParticle());

  function drawLine(a, b) {
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (dist > 130) return;
    ctx.strokeStyle = `rgba(59,130,246,${0.04 * (1 - dist / 130)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.dx;
      p.y += p.dy;

      if (p.fadeIn) {
        p.alpha += p.dAlpha;
        if (p.alpha >= 0.35) p.fadeIn = false;
      } else {
        p.alpha -= p.dAlpha * 0.5;
      }

      if (p.y < -5 || p.alpha <= 0) {
        particles[i] = createParticle();
        particles[i].y = H + 5;
        continue;
      }

      for (let j = i + 1; j < particles.length; j++) drawLine(p, particles[j]);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99,179,237,${p.alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }
  tick();
})();

// =============================================
// TYPEWRITER EFFECT (hero subtitle)
// =============================================
(function initTypewriter() {
  const el = document.getElementById('hero-sub-text');
  if (!el) return;

  const lines = [
    { text: 'Building scalable distributed systems at ', bold: 'Jio Platforms' },
    { text: ' — impacting millions of users across India\'s largest telecom network.', bold: null },
  ];

  const fullText = lines[0].text + lines[0].bold + lines[1].text;
  const boldStart = lines[0].text.length;
  const boldEnd   = boldStart + lines[0].bold.length;

  const cursor = document.createElement('span');
  cursor.className = 'typewriter-cursor';
  el.appendChild(cursor);

  let i = 0;
  const delay = 900;
  const speed = 28;

  function type() {
    if (i > fullText.length) return;
    const typed = fullText.slice(0, i);
    el.innerHTML = '';

    const before  = typed.slice(0, Math.min(i, boldStart));
    const boldPart = i > boldStart ? typed.slice(boldStart, Math.min(i, boldEnd)) : '';
    const after   = i > boldEnd   ? typed.slice(boldEnd) : '';

    if (before)    el.insertAdjacentText('beforeend', before);
    if (boldPart)  { const s = document.createElement('strong'); s.textContent = boldPart; el.appendChild(s); }
    if (after)     el.insertAdjacentText('beforeend', after);

    el.appendChild(cursor);
    i++;
    setTimeout(type, speed);
  }

  setTimeout(type, delay);
})();

// =============================================
// INTERSECTION OBSERVER — SCROLL ANIMATIONS
// =============================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// =============================================
// COUNTER ANIMATION
// =============================================
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1400;
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round((1 - Math.pow(1 - t, 3)) * target);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

// =============================================
// ACTIVE NAV LINK
// =============================================
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a, .mobile-menu a');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.remove('active-nav');
        if (link.getAttribute('href') === `#${entry.target.id}`) link.classList.add('active-nav');
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(sec => navObserver.observe(sec));

// =============================================
// SMOOTH SCROLL
// =============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// =============================================
// PARALLAX BLOBS (desktop only)
// =============================================
if (window.innerWidth >= 768) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const b1 = document.querySelector('.blob-1');
    const b2 = document.querySelector('.blob-2');
    if (b1) b1.style.transform = `translateY(${y * 0.15}px)`;
    if (b2) b2.style.transform = `translateY(${y * -0.1}px)`;
  }, { passive: true });
}

// =============================================
// CODE WINDOW 3D TILT
// =============================================
const codeWindow = document.querySelector('.code-window');
if (codeWindow) {
  const heroEl = document.getElementById('hero');
  heroEl.addEventListener('mousemove', (e) => {
    const rect = heroEl.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    codeWindow.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 6}deg)`;
  });
  heroEl.addEventListener('mouseleave', () => {
    codeWindow.style.transform = 'perspective(1000px) rotateY(-4deg) rotateX(2deg)';
  });
}

// =============================================
// CURSOR GLOW (pointer devices only)
// =============================================
if (window.innerWidth > 768 && window.matchMedia('(hover: hover)').matches) {
  const glow = document.createElement('div');
  glow.style.cssText = [
    'position:fixed', 'width:320px', 'height:320px', 'border-radius:50%',
    'background:radial-gradient(circle,rgba(59,130,246,0.07) 0%,transparent 70%)',
    'pointer-events:none', 'z-index:9999', 'transform:translate(-50%,-50%)',
    'transition:opacity 0.3s', 'will-change:left,top',
  ].join(';');
  document.body.appendChild(glow);

  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { glow.style.opacity = '1'; });

  (function animGlow() {
    cx += (mx - cx) * 0.1;
    cy += (my - cy) * 0.1;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    requestAnimationFrame(animGlow);
  })();
}

// =============================================
// ACTIVE NAV STYLE
// =============================================
const s = document.createElement('style');
s.textContent = `.active-nav { color: var(--text) !important; }`;
document.head.appendChild(s);
