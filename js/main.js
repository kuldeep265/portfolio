function $(selector, root = document) {
  return root.querySelector(selector);
}

function $all(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

// Theme toggle (persisted)
const themeToggle = $('#themeToggle');
const rootEl = document.documentElement;

function applyTheme(theme) {
  if (theme === 'light') rootEl.setAttribute('data-theme', 'light');
  else rootEl.removeAttribute('data-theme');
  if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
}

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light' || savedTheme === 'dark') applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const isLight = rootEl.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    localStorage.setItem('theme', next);
    applyTheme(next);
    showToast(next === 'light' ? 'Light mode enabled' : 'Dark mode enabled');
  });
}

// Mobile nav toggle
const hamburger = $('.hamburger');
const navMenu = $('nav ul');

function setMenuOpen(open) {
  if (!navMenu || !hamburger) return;
  navMenu.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
}

if (hamburger) {
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.addEventListener('click', () => {
    const open = navMenu?.classList.contains('open');
    setMenuOpen(!open);
  });
}

$all('nav ul a').forEach(a => {
  a.addEventListener('click', () => setMenuOpen(false));
});

// Set active nav link
const currentPage = location.pathname.split('/').pop() || 'index.html';
$all('nav ul a').forEach(link => {
  if (link.getAttribute('href') === currentPage) {
    link.classList.add('active');
  }
});

// Hero particles (home page)
(function initHeroParticles() {
  if (currentPage !== '' && currentPage !== 'index.html') return;
  const canvas = document.getElementById('heroParticles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const count = Math.floor((width * height) / 5000); // higher density
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.4 + Math.random() * 0.8,  // tiny sharp dots
      dx: -0.12 + Math.random() * 0.24,
      dy: -0.08 + Math.random() * 0.16,
      alpha: 0.4 + Math.random() * 0.5,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      // sharp solid circle, no gradient blur
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(step);
})();

// Animate skill bars on scroll (skills page)
function animateSkillBars() {
  $all('.skill-bar-fill').forEach(bar => {
    const target = bar.dataset.width;
    bar.style.width = target;
  });
}

const skillSection = $('.skill-bar-container');
if (skillSection) {
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      animateSkillBars();
      observer.disconnect();
    }
  }, { threshold: 0.3 });
  observer.observe(skillSection);
}

// Projects filters (projects page)
const projectsGrid = $('.projects-grid');
if (projectsGrid) {
  const searchInput = $('#projectSearch');
  const chips = $all('.chip[data-filter]');
  const cards = $all('.project-card', projectsGrid);

  function normalize(s) {
    return (s || '').toLowerCase().trim();
  }

  function getActiveFilter() {
    const active = chips.find(c => c.classList.contains('active'));
    return active ? active.dataset.filter : 'all';
  }

  function applyProjectFilters() {
    const query = normalize(searchInput?.value);
    const active = normalize(getActiveFilter());

    let visibleCount = 0;
    cards.forEach(card => {
      const title = normalize($('.project-info h3', card)?.textContent);
      const desc = normalize($('.project-info p', card)?.textContent);
      const tags = normalize(card.dataset.tags);
      const matchesText = !query || title.includes(query) || desc.includes(query) || tags.includes(query);
      const matchesTag = active === 'all' || tags.split(',').map(t => normalize(t)).includes(active);
      const visible = matchesText && matchesTag;
      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount += 1;
    });

    const counter = $('#projectCount');
    if (counter) counter.textContent = `${visibleCount} project${visibleCount === 1 ? '' : 's'} shown`;
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyProjectFilters);
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      applyProjectFilters();
    });
  });

  applyProjectFilters();
}

// Project details modal (projects page)
const projectModal = $('#projectModal');
if (projectModal) {
  const titleEl = $('#projectModalTitle');
  const subtitleEl = $('#projectModalSubtitle');
  const bodyEl = $('#projectModalBody');

  const PROJECTS = {
    'fone-factory': {
      title: 'Fone Factory',
      subtitle: 'MERN mobile store',
      bullets: [
        'Product listing with search and multi-filters (brand, price, rating, storage, etc.)',
        'Google authentication for secure sign-in',
        'Payment gateway integration + order flow',
        'Admin-friendly structure for managing products (optional)',
      ],
      tech: ['MongoDB', 'Express', 'React', 'Node.js', 'Google Auth', 'Payments'],
    },
    farmfresh: {
      title: 'FarmFresh',
      subtitle: 'Local farmers marketplace',
      bullets: [
        'Clean product grid UI with search',
        'Simple navigation (login/register) and server-side handling (PHP)',
        'Responsive layout for mobile and desktop',
      ],
      tech: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    },
    'gemini-poem-refiner': {
      title: 'AI Chatbot (Poem Refiner)',
      subtitle: 'Gemini 2.0 Flash',
      bullets: [
        'Refines poems with clearer wording, better flow, and optional rhyme',
        'Tone/style controls (formal, romantic, funny, etc.)',
        'Fast iterations using Gemini 2.0 Flash',
      ],
      tech: ['Gemini 2.0 Flash', 'Prompt engineering', 'UI'],
    },
  };

  function renderProject(key) {
    const p = PROJECTS[key];
    if (!p) return false;
    if (titleEl) titleEl.textContent = p.title;
    if (subtitleEl) subtitleEl.textContent = p.subtitle;
    if (bodyEl) {
      bodyEl.innerHTML =
        `<div><strong>Key features</strong></div>` +
        `<ul>${p.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` +
        `<div><strong>Tech</strong></div>` +
        `<div class="pill-row">${p.tech.map(t => `<span class="pill">${t}</span>`).join('')}</div>`;
    }
    return true;
  }

  function openModal(key) {
    if (!renderProject(key)) return;
    if (typeof projectModal.showModal === 'function') projectModal.showModal();
    else projectModal.setAttribute('open', '');
  }

  function closeModal() {
    if (typeof projectModal.close === 'function') projectModal.close();
    else projectModal.removeAttribute('open');
  }

  $all('[data-open-project]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.openProject));
  });

  $all('[data-close-project]').forEach(btn => btn.addEventListener('click', closeModal));

  projectModal.addEventListener('click', e => {
    const rect = projectModal.getBoundingClientRect();
    const inDialog =
      rect.top <= e.clientY &&
      e.clientY <= rect.top + rect.height &&
      rect.left <= e.clientX &&
      e.clientX <= rect.left + rect.width;
    if (!inDialog) closeModal();
  });

  projectModal.addEventListener('cancel', e => {
    e.preventDefault();
    closeModal();
  });
}

// Skills filters (skills page)
const skillsRoot = $('[data-skill-filters]');
if (skillsRoot) {
  const chips = $all('[data-skill-filter]', skillsRoot);
  const cards = $all('.skill-arsenal-card[data-category]', skillsRoot);

  function setActive(filter) {
    const f = (filter || 'all').toLowerCase().trim();
    chips.forEach(c => c.classList.toggle('active', c.dataset.skillFilter === f));
    cards.forEach(card => {
      const category = (card.dataset.category || '').toLowerCase();
      const show = f === 'all' || category === f;
      card.style.display = show ? '' : 'none';
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => setActive(chip.dataset.skillFilter));
  });

  setActive('all');
}

// Contact form (contact page)
const form = $('.contact-form');
if (form) {
  const fields = {
    name: $('#name'),
    email: $('#email'),
    subject: $('#subject'),
    message: $('#message'),
  };

  function setInvalid(el, msg) {
    if (!el) return;
    const group = el.closest('.form-group');
    if (!group) return;
    group.classList.add('invalid');
    const err = $('.form-error', group);
    if (err) err.textContent = msg;
  }

  function clearInvalid(el) {
    if (!el) return;
    const group = el.closest('.form-group');
    if (!group) return;
    group.classList.remove('invalid');
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  Object.values(fields).forEach(el => {
    if (!el) return;
    el.addEventListener('input', () => clearInvalid(el));
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name = (fields.name?.value || '').trim();
    const email = (fields.email?.value || '').trim();
    const subject = (fields.subject?.value || '').trim() || 'Portfolio contact';
    const message = (fields.message?.value || '').trim();

    let ok = true;
    if (!name) {
      ok = false;
      setInvalid(fields.name, 'Please enter your name.');
    }
    if (!email) {
      ok = false;
      setInvalid(fields.email, 'Please enter your email.');
    } else if (!isEmail(email)) {
      ok = false;
      setInvalid(fields.email, 'Please enter a valid email.');
    }
    if (!message) {
      ok = false;
      setInvalid(fields.message, 'Please enter a message.');
    }

    if (!ok) {
      showToast('Please fix the highlighted fields.');
      return;
    }

    const to = 'kuldeepsharma78607860@gmail.com';
    const bodyText = `Hi Kuldeep,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`;

    const gmailUrl = `https://mail.google.com/mail/u/0/?view=cm&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}&fs=1&tf=1`;
    window.open(gmailUrl, '_blank');

    showToast('Opening Gmail…');
    form.reset();
  });
}

// Resume tabs (resume page)
const resumeRoot = $('[data-resume-tabs]');
if (resumeRoot) {
  const tabButtons = $all('.tab-btn[data-tab]', resumeRoot);
  const panels = $all('.tab-panel[data-panel]', resumeRoot);

  function setActive(tab, { updateHash = true } = {}) {
    const key = (tab || '').toLowerCase().trim();
    if (!key) return;

    tabButtons.forEach(btn => {
      const isActive = btn.dataset.tab === key;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive) btn.focus({ preventScroll: true });
    });

    panels.forEach(p => {
      const isActive = p.dataset.panel === key;
      p.hidden = !isActive;
    });

    if (updateHash) {
      history.replaceState(null, '', `#${encodeURIComponent(key)}`);
    }
  }

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => setActive(btn.dataset.tab));
  });

  // Deep link support: resume.html#skills
  const initial = decodeURIComponent((location.hash || '').replace('#', ''));
  const initialKey = tabButtons.some(b => b.dataset.tab === initial) ? initial : tabButtons[0]?.dataset.tab;
  if (initialKey) setActive(initialKey, { updateHash: false });

  window.addEventListener('hashchange', () => {
    const key = decodeURIComponent((location.hash || '').replace('#', ''));
    if (tabButtons.some(b => b.dataset.tab === key)) setActive(key, { updateHash: false });
  });
}

// WhatsApp chatbot (site-wide)
const WHATSAPP_NUMBER = '917898512103';

function initWhatsAppChatbot() {
  if (document.getElementById('waChatbot')) return;

  const bot = document.createElement('div');
  bot.id = 'waChatbot';
  bot.innerHTML = `
    <button class="wa-fab" type="button" aria-label="Open chat" aria-expanded="false">💬</button>
    <div class="wa-panel" role="dialog" aria-label="Chatbot">
      <div class="wa-head">
        <div>
          <strong>Contact on WhatsApp</strong>
          <div class="wa-sub">Send a message directly</div>
        </div>
        <button class="wa-x" type="button" aria-label="Close chat">✕</button>
      </div>
      <div class="wa-body">
        <label class="wa-label" for="waMsg">Your message</label>
        <textarea id="waMsg" class="wa-text" rows="4" placeholder="Type your message…"></textarea>
        <button class="wa-send" type="button">Contact on WhatsApp</button>
        <div class="wa-hint">Opens WhatsApp with your message ready to send.</div>
      </div>
    </div>
  `;
  document.body.appendChild(bot);

  const fab = bot.querySelector('.wa-fab');
  const panel = bot.querySelector('.wa-panel');
  const closeBtn = bot.querySelector('.wa-x');
  const sendBtn = bot.querySelector('.wa-send');
  const msgEl = bot.querySelector('#waMsg');

  function open() {
    panel.classList.add('open');
    fab.setAttribute('aria-expanded', 'true');
    setTimeout(() => msgEl?.focus(), 0);
  }
  function close() {
    panel.classList.remove('open');
    fab.setAttribute('aria-expanded', 'false');
  }

  fab.addEventListener('click', () => (panel.classList.contains('open') ? close() : open()));
  closeBtn.addEventListener('click', close);

  sendBtn.addEventListener('click', () => {
    const msg = (msgEl.value || '').trim();
    if (!msg) {
      showToast('Type a message first.');
      return;
    }

    const page = location.pathname.split('/').pop() || 'index.html';
    const text = `Portfolio message (${page}):\n\n${msg}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    msgEl.value = '';
    showToast('Opening WhatsApp…');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
}

initWhatsAppChatbot();

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
