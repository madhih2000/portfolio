/* ================================================================
   main.js — Preloader, GSAP Animations, Nav, Cursor, Particles
   Core orchestration file. Imports scene modules.
   ================================================================ */

import { initHeroScene } from './hero-scene.js';
import { initProjectScenes } from './project-scenes.js';
import { initTechStackScene } from './techstack-scene.js';

// ===== INIT 3D SCENES =====
initHeroScene();

// ===== PARTICLES =====
(function createParticles() {
  const c = document.getElementById('particles');
  if (!c) return;
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = Math.random() * 100 + '%';
    p.style.opacity = Math.random() * 0.4 + 0.1;
    const size = (Math.random() * 2 + 1) + 'px';
    p.style.width = size;
    p.style.height = size;
    p.style.background = `rgba(145, 94, 255, ${0.3 + Math.random() * 0.3})`;
    c.appendChild(p);
    gsap.to(p, {
      y: -80 - Math.random() * 160,
      x: (Math.random() - 0.5) * 80,
      duration: 6 + Math.random() * 10,
      repeat: -1, yoyo: true,
      ease: 'power1.inOut',
      delay: Math.random() * 4
    });
  }
})();

// ===== CUSTOM CURSOR =====
(function initCursor() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || window.innerWidth < 768) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function loop() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`;
    ring.style.transform = `translate(${rx - 18}px, ${ry - 18}px)`;
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, .proj-card, .skill-tag').forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.style.width = '56px'; ring.style.height = '56px';
      ring.style.borderColor = 'rgba(145, 94, 255, 0.6)';
    });
    el.addEventListener('mouseleave', () => {
      ring.style.width = '36px'; ring.style.height = '36px';
      ring.style.borderColor = 'rgba(34, 211, 238, 0.35)';
    });
  });
})();

// ===== PRELOADER =====
(function preloader() {
  const tl = gsap.timeline();

  tl.to('.brain-path', { strokeDashoffset: 0, duration: 1.5, stagger: 0.3, ease: 'power2.inOut' })
    .to('.preloader-brain circle', { opacity: 1, duration: 0.4, stagger: 0.08 }, '-=0.6')
    .to('.preloader-text', { opacity: 1, duration: 0.4 }, '-=0.5')
    .to('.progress-pct', { opacity: 1, duration: 0.3 }, '-=0.3')
    .to('.progress-wrap', { opacity: 1, duration: 0.3 }, '-=0.2')
    .to('.progress-bar', {
      width: '100%', duration: 1.8, ease: 'power2.inOut',
      onUpdate: function () {
        document.querySelector('.progress-pct').textContent = Math.round(this.progress() * 100) + '%';
      }
    })
    .to('.preloader', {
      opacity: 0, scale: 0.9, filter: 'blur(12px)', duration: 0.7, ease: 'power3.inOut',
      onComplete: () => {
        document.querySelector('.preloader').style.display = 'none';
        revealSite();
      }
    }, '+=0.2');
})();

// ===== REVEAL SITE =====
function revealSite() {
  gsap.to('.main-content', { opacity: 1, duration: 0.4 });
  gsap.to('.nav', { opacity: 1, duration: 0.7, ease: 'power3.out', delay: 0.1 });

  // Hero entrance
  const heroTl = gsap.timeline({ delay: 0.2 });
  heroTl
    .fromTo('.hero-badge', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
    .fromTo('.hero-title', { opacity: 0, y: 40, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }, '-=0.3')
    .fromTo('.hero-role', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .fromTo('.hero-desc', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .fromTo('.hero-ctas', { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
    .fromTo('.hero-scroll-hint', { opacity: 0 }, { opacity: 0.5, duration: 0.8 }, '-=0.2');

  // Floating orbs
  gsap.utils.toArray('.glow-orb').forEach((o, i) => {
    gsap.to(o, {
      y: -25 + Math.random() * 50, x: -15 + Math.random() * 30,
      duration: 4 + Math.random() * 3, repeat: -1, yoyo: true,
      ease: 'power1.inOut', delay: i * 0.4
    });
  });

  // ===== SCROLL TRIGGERS =====
  gsap.registerPlugin(ScrollTrigger);

  // Section headers
  gsap.utils.toArray('.section-header').forEach(h => {
    gsap.fromTo(h,
      { opacity: 0, y: 35, filter: 'blur(6px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } }
    );
  });

  // About
  gsap.fromTo('.about-spline-wrap', { opacity: 0, x: -50, scale: 0.95 }, {
    opacity: 1, x: 0, scale: 1, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.about-layout', start: 'top 80%' }
  });
  gsap.fromTo('.about-bio', { opacity: 0, x: 50 }, {
    opacity: 1, x: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.about-layout', start: 'top 80%' }
  });

  // Skills
  gsap.fromTo('.skill-tag', { opacity: 0, y: 15, scale: 0.9 }, {
    opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'back.out(1.5)',
    scrollTrigger: { trigger: '.skills-wrap', start: 'top 85%' }
  });

  // Experience
  gsap.utils.toArray('.exp-item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity: 0, x: -35, filter: 'blur(4px)' },
      { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 85%' }, delay: i * 0.08 }
    );
  });

  // Project cards
  gsap.utils.toArray('.proj-card').forEach((c, i) => {
    gsap.fromTo(c,
      { opacity: 0, y: 40, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' }, delay: i * 0.06 }
    );
  });

  // Education
  gsap.utils.toArray('.edu-card').forEach((c, i) => {
    gsap.fromTo(c, { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%' }, delay: i * 0.12 });
  });

  // Awards
  gsap.utils.toArray('.award-item').forEach((item, i) => {
    gsap.fromTo(item, { opacity: 0, x: -25 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 88%' }, delay: i * 0.06 });
  });

  // Contact
  gsap.fromTo('.form-group', { opacity: 0, x: -25 }, {
    opacity: 1, x: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-form', start: 'top 80%' }
  });

  // Resume
  gsap.fromTo('.resume-hl-item', { opacity: 0, y: 28 }, {
    opacity: 1, y: 0, duration: 0.55, stagger: 0.10, ease: 'power3.out',
    scrollTrigger: { trigger: '.resume-section', start: 'top 82%' }
  });
  gsap.fromTo('.resume-desc', { opacity: 0, y: 20 }, {
    opacity: 1, y: 0, duration: 0.6, ease: 'power3.out',
    scrollTrigger: { trigger: '.resume-section', start: 'top 78%' }
  });
  gsap.fromTo('.btn-download-resume', { opacity: 0, scale: 0.88, y: 16 }, {
    opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.resume-section', start: 'top 75%' }
  });

  // Footer
  gsap.fromTo('.footer', { opacity: 0, y: 30 }, {
    opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
    scrollTrigger: { trigger: '.footer', start: 'top 92%' }
  });

  // Tech Stack 3D keyboard
  gsap.fromTo('.techstack-scene-wrap', { opacity: 0, x: 60, scale: 0.9 }, {
    opacity: 1, x: 0, scale: 1, duration: 1.2, ease: 'power3.out',
    scrollTrigger: { trigger: '.techstack-section', start: 'top 75%' }
  });
  gsap.fromTo('.techstack-info', { opacity: 0, x: -40 }, {
    opacity: 1, x: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.techstack-section', start: 'top 75%' }
  });

  // Init project 3D scenes after reveal (cards are visible)
  setTimeout(() => { initProjectScenes(); initTechStackScene(); }, 300);
}

// ===== NAVIGATION =====
document.getElementById('hamburger').addEventListener('click', function () {
  this.classList.toggle('active');
  document.getElementById('mobileMenu').classList.toggle('active');
});

document.querySelectorAll('.mobile-menu a').forEach(a => {
  a.addEventListener('click', () => {
    document.getElementById('hamburger').classList.remove('active');
    document.getElementById('mobileMenu').classList.remove('active');
  });
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      gsap.to(window, { duration: 1, scrollTo: { y: target, offsetY: 60 }, ease: 'power3.inOut' });
    }
  });
});

// ===== THEME TOGGLE =====
(function initTheme() {
  const btn  = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  if (!btn) return;

  function applyTheme(light) {
    document.body.classList.toggle('light-mode', light);
    icon.className = light ? 'ph ph-moon' : 'ph ph-sun';
  }

  // Restore saved preference on load
  applyTheme(localStorage.getItem('theme') === 'light');

  btn.addEventListener('click', () => {
    const isLight = !document.body.classList.contains('light-mode');
    applyTheme(isLight);
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });
})();

// ===== YEARS OF EXPERIENCE =====
(function updateYearsExp() {
  const now = new Date();

  // Each actual work period — gaps between roles are excluded
  const roles = [
    { start: new Date(2021, 0), end: new Date(2021, 5) },  // Jan 2021 — Jun 2021
    { start: new Date(2022, 4), end: new Date(2022, 6) },  // May 2022 — Jul 2022
    { start: new Date(2023, 4), end: new Date(2023, 7) },  // May 2023 — Aug 2023
    { start: new Date(2024, 4), end: new Date(2024, 7) },  // May 2024 — Aug 2024
    { start: new Date(2025, 6), end: now },                 // Jul 2025 — Present
  ];

  let totalMonths = 0;
  roles.forEach(({ start, end }) => {
    totalMonths += (end.getFullYear() - start.getFullYear()) * 12
                 + (end.getMonth() - start.getMonth()) + 1;
  });

  const years = Math.floor(totalMonths / 12);
  const label = years + '+';

  document.querySelectorAll('.stat-card').forEach(card => {
    const lbl = card.querySelector('.stat-lbl');
    if (lbl && lbl.textContent.trim() === 'Years Exp') {
      card.querySelector('.stat-num').textContent = label;
    }
  });

  document.querySelectorAll('.resume-hl-item').forEach(item => {
    const lbl = item.querySelector('.resume-hl-lbl');
    if (lbl && lbl.textContent.trim() === 'Years Experience') {
      item.querySelector('.resume-hl-num').textContent = label;
    }
  });
})();

// ===== SUBMIT HANDLER =====
const submitBtn = document.querySelector('.btn-submit');
if (submitBtn) {
  submitBtn.addEventListener('click', () => {
    submitBtn.innerHTML = '<i class="ph ph-check-circle"></i> Sent!';
    submitBtn.style.background = 'linear-gradient(135deg, #22d3ee, #4f7dff)';
  });
}
