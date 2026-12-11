// ===== Theme toggle (remembers choice, respects system setting first) =====
const root = document.documentElement;
root.classList.add('js');

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
}

let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// ===== Scroll reveal =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ===== Highlight the nav link of the section in view =====
const navLinks = document.querySelectorAll('.nav-link');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => sectionObserver.observe(s));

// ===== Guide: answers come from this list. Edit the text to change what it says. =====
const FALLBACKS = [
  "I don't have that info, but you can reach Marian at arguellesmrn@gmail.com",
  "That's a great question, but I only have a few details about Marian. For anything else, you can email her at arguellesmrn@gmail.com",
  "I'm not sure about that one. Try asking about her skills, education, or goals, or reach Marian directly at arguellesmrn@gmail.com"
];
let lastFallback = -1;

function pickFallback() {
  let i;
  do { i = Math.floor(Math.random() * FALLBACKS.length); } while (i === lastFallback && FALLBACKS.length > 1);
  lastFallback = i;
  return FALLBACKS[i];
}

const KNOWLEDGE = [
  {
    keywords: ['who', 'introduce', 'yourself', 'about you', 'name'],
    answer: "Marian (Marianella Roshan Zoe S. Arguelles) is a 3rd-year BS Information Technology student at Philippine Christian University in Manila. She is adaptable, with a background in communication and leadership."
  },
  {
    keywords: ['skill', 'good at', 'strength', 'programming', 'language', 'code', 'coding'],
    answer: "Marian codes in JavaScript, HTML, and C#. She is also strong in problem solving, critical thinking, public speaking, teamwork, creativity, group coordination, and conflict resolution."
  },
  {
    keywords: ['learning', 'learn', 'lvmh', 'course', 'study now'],
    answer: "Marian is currently in the INSIDE LVMH learning program, alongside her BSIT studies at Philippine Christian University."
  },
  {
    keywords: ['education', 'school', 'studied', 'study', 'college', 'university', 'strand', 'degree'],
    answer: "Marian attended Smart Thinkers Child Development Center from 2011 to 2012, then NU-Nazareth School from 2012 to 2024, graduating from the STEM strand. Since 2024 she has been taking BS Information Technology at Philippine Christian University."
  },
  {
    keywords: ['achievement', 'award', 'accomplish', 'proud', 'recognition', 'leader', 'leadership'],
    answer: "Marian was an academic achiever in 2012, graduated with honors in 2013, and competed in a Science Investigatory Project in 2017. She was Secretary and Peace Officer at NU-Nazareth School, President and Public Information Officer of the Dance Club and Science Club, and led her group as the Research Colloquium Representative in 2024."
  },
  {
    keywords: ['goal', 'future', 'plan', 'career', 'industry', 'fashion', 'business', 'dream', 'aim'],
    answer: "Marian wants to work in the IT section of a company in the fashion or business industry."
  },
  {
    keywords: ['internship', 'intern', 'job', 'hire', 'hiring', 'open', 'available', 'work'],
    answer: "Yes, Marian is open to internships and job offers."
  },
  {
    keywords: ['fun', 'hobby', 'hobbies', 'free time', 'enjoy', 'sport', 'badminton'],
    answer: "In her free time, Marian plays sports like badminton and enjoys the arts."
  },
  {
    keywords: ['contact', 'email', 'reach', 'message', 'location', 'where', 'live'],
    answer: "You can email Marian at arguellesmrn@gmail.com. She is based in Manila, Philippines."
  }
];

function findAnswer(question) {
  const q = question.toLowerCase();
  let best = null;
  let bestScore = 0;
  KNOWLEDGE.forEach((entry) => {
    const score = entry.keywords.filter((k) => q.includes(k)).length;
    if (score > bestScore) { best = entry; bestScore = score; }
  });
  return best ? best.answer : pickFallback();
}

// ===== Guide: open, close, send =====
const chatToggle = document.getElementById('chat-toggle');
const chatBox = document.getElementById('chat-box');
const chatClose = document.getElementById('chat-close');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');

function setChatOpen(open) {
  chatBox.hidden = !open;
  chatToggle.setAttribute('aria-expanded', String(open));
  chatToggle.textContent = open ? 'Close' : 'Ask me';
  if (open) chatInput.focus();
}
chatToggle.addEventListener('click', () => setChatOpen(chatBox.hidden));
chatClose.addEventListener('click', () => { setChatOpen(false); chatToggle.focus(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !chatBox.hidden) setChatOpen(false); });

function addMessage(text, who) {
  const p = document.createElement('p');
  p.className = 'chat-message chat-message-' + who;
  p.textContent = text;
  chatMessages.appendChild(p);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function ask(question) {
  const text = question.trim();
  if (!text) return;
  addMessage(text, 'user');
  chatInput.value = '';
  setTimeout(() => addMessage(findAnswer(text), 'bot'), 450);
}

chatSend.addEventListener('click', () => ask(chatInput.value));
chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(chatInput.value); });
document.querySelectorAll('.chat-chip').forEach((chip) => {
  chip.addEventListener('click', () => ask(chip.textContent));
});

// ===== Custom cursor icon (mouse devices only) =====
const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hasMouse) {
  root.classList.add('custom-cursor');

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  // Four-point sparkle icon. Swap this <path> to change the icon.
  cursor.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z"/></svg>';

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');

  document.body.append(ring, cursor);

  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0, started = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    if (!started) {
      started = true;
      ringX = mouseX; ringY = mouseY;
      cursor.classList.add('is-visible');
      ring.classList.add('is-visible');
    }
    const t = e.target;
    const overInput = t.closest && t.closest('input, textarea');
    const overClickable = t.closest && t.closest('a, button, label, .chip, [data-popup]');
    cursor.classList.toggle('is-text', !!overInput);
    ring.classList.toggle('is-text', !!overInput);
    cursor.classList.toggle('is-active', !!overClickable);
    ring.classList.toggle('is-active', !!overClickable);
  });

  document.addEventListener('mousedown', () => { cursor.classList.add('is-down'); ring.classList.add('is-down'); });
  document.addEventListener('mouseup', () => { cursor.classList.remove('is-down'); ring.classList.remove('is-down'); });
  document.documentElement.addEventListener('mouseleave', () => { cursor.classList.remove('is-visible'); ring.classList.remove('is-visible'); });
  document.documentElement.addEventListener('mouseenter', () => { if (started) { cursor.classList.add('is-visible'); ring.classList.add('is-visible'); } });

  // The ring trails slightly behind the icon
  (function follow() {
    const speed = reduceMotion ? 1 : 0.18;
    ringX += (mouseX - ringX) * speed;
    ringY += (mouseY - ringY) * speed;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(follow);
  })();
}

// ===== Popups (hover or keyboard focus on desktop, tap on phones) =====
const popup = document.createElement('div');
popup.className = 'popup';
popup.id = 'popup';
popup.setAttribute('role', 'tooltip');
document.body.appendChild(popup);

let popupTarget = null;

function positionPopup(el) {
  const r = el.getBoundingClientRect();
  const pr = popup.getBoundingClientRect();
  let left = r.left + r.width / 2 - pr.width / 2;
  left = Math.max(12, Math.min(left, window.innerWidth - pr.width - 12));
  let top = r.top - pr.height - 12;
  if (top < 12) top = r.bottom + 12;
  popup.style.left = left + 'px';
  popup.style.top = top + 'px';
}

function showPopup(el) {
  popupTarget = el;
  popup.textContent = el.dataset.popup;
  el.setAttribute('aria-describedby', 'popup');
  positionPopup(el);
  popup.classList.add('show');
}

function hidePopup() {
  if (popupTarget) popupTarget.removeAttribute('aria-describedby');
  popupTarget = null;
  popup.classList.remove('show');
}

// To add a popup to any element, give it: tabindex="0" data-popup="Your text"
document.querySelectorAll('[data-popup]').forEach((el) => {
  let pointerType = 'mouse';
  el.addEventListener('pointerdown', (e) => { pointerType = e.pointerType; });
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showPopup(el); });
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hidePopup(); });
  el.addEventListener('focus', () => showPopup(el));
  el.addEventListener('blur', hidePopup);
  el.addEventListener('click', () => {
    if (pointerType === 'mouse') return;
    popupTarget === el ? hidePopup() : showPopup(el);
  });
});

document.addEventListener('click', (e) => { if (popupTarget && !e.target.closest('[data-popup]')) hidePopup(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hidePopup(); });
window.addEventListener('scroll', hidePopup, { passive: true });