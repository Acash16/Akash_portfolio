/* ================================================================
   PORTFOLIO — Main.js
   ================================================================ */

/* ── 1. CURRENT YEAR ─────────────────────────────────────────── */
document.getElementById('year').textContent = new Date().getFullYear();

/* ── 2. NAV SCROLL SHRINK ────────────────────────────────────── */
const nav = document.querySelector('.nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
}

/* ── 3. SMOOTH SCROLL FOR ALL HASH LINKS ────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ── 4. SKILL BARS ───────────────────────────────────────────── */
document.querySelectorAll('[data-skill]').forEach(el => {
  const name = el.dataset.skill;
  const pct  = el.dataset.pct;
  el.innerHTML = `
    <div class="skill-bar__label">
      <span>${name}</span>
      <span>${pct}%</span>
    </div>
    <div class="skill-bar__track">
      <div class="skill-bar__fill" data-target="${pct}"></div>
    </div>`;
});

const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-bar__fill').forEach(fill => {
        fill.style.width = fill.dataset.target + '%';
      });
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('[data-skill]').forEach(el => barObserver.observe(el));

/* ── 5. SCROLL REVEAL ────────────────────────────────────────── */
document.querySelectorAll('.highlight-card, .project-card, .about__grid, .contact__form, .contact__socials').forEach(el => {
  el.classList.add('reveal');
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── 6. ACTIVE NAV HIGHLIGHT ─────────────────────────────────── */
const navAnchors = document.querySelectorAll('.nav__links a');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.style.color = '');
      const active = document.querySelector(`.nav__links a[href="#${entry.target.id}"]`);
      if (active) active.style.color = 'var(--clr-accent)';
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('section[id]').forEach(s => sectionObserver.observe(s));

/* ── 7. PROFILE PHOTO FALLBACK ───────────────────────────────── */
const profilePhoto = document.getElementById('profilePhoto');
if (profilePhoto) {
  profilePhoto.addEventListener('error', () => {
    profilePhoto.style.display = 'none';
    profilePhoto.parentElement.style.background = 'linear-gradient(135deg, #4A2DFF 0%, #9B4DFF 50%, #C6FF00 100%)';
    const initials = document.createElement('div');
    initials.style.cssText = 'display:flex;align-items:center;justify-content:center;height:100%;font-size:5rem;font-weight:800;color:rgba(255,255,255,0.9);font-family:Syne,sans-serif;';
    initials.textContent = 'AK';
    profilePhoto.parentElement.appendChild(initials);
  });
}

/* ── 8. CONTACT FORM ─────────────────────────────────────────── */
const form        = document.getElementById('contactForm');
const submitBtn   = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');

const fields = {
  name:    { el: document.getElementById('name'),    err: document.getElementById('nameErr'),    validate: v => v.trim().length >= 2 ? '' : 'Please enter your name.' },
  email:   { el: document.getElementById('email'),   err: document.getElementById('emailErr'),   validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.' },
  subject: { el: document.getElementById('subject'), err: document.getElementById('subjectErr'), validate: v => v.trim().length >= 3 ? '' : 'Please enter a subject.' },
  message: { el: document.getElementById('message'), err: document.getElementById('msgErr'),     validate: v => v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.' },
};

Object.values(fields).forEach(({ el, err, validate }) => {
  el.addEventListener('input', () => {
    const msg = validate(el.value);
    err.textContent = msg;
    el.classList.toggle('error', !!msg);
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let valid = true;
  Object.values(fields).forEach(({ el, err, validate }) => {
    const msg = validate(el.value);
    err.textContent = msg;
    el.classList.toggle('error', !!msg);
    if (msg) valid = false;
  });
  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  const data = Object.fromEntries(new FormData(form));

  try {
    const res = await fetch('/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      form.reset();
      formSuccess.classList.add('show');
      setTimeout(() => formSuccess.classList.remove('show'), 6000);
    } else {
      alert('Something went wrong. Please email me directly!');
    }
  } catch {wh
    form.reset();
    formSuccess.classList.add('show');
    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Send Message <span class="btn__arrow">→</span>';
  }
});