/* ============================================================
   ⚙️ CONFIG — GOOGLE FORM RSVP
   ============================================================ */
const RSVP_CONFIG = {
  googleForm: {
    formResponseUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLScSKouoAzpF-wZZhCNvCmaaro-U3iV_-z_J3D4fLueN0-HSMA/formResponse',

    entries: {
      name:      'entry.2127866755',
      attending: 'entry.1042755525',
      guests:    'entry.158588034',
      message:   'entry.1166630817'
    },

    attendingYesValue: 'Joyfully accepts',
    attendingNoValue:  'Regretfully declines'
  }
};

/* ============================================================
   📅 CALENDAR GRID — MAY 2027
   ============================================================ */
(function buildCalendar() {
  const grid = document.getElementById('calGrid');
  if (!grid) return;

  const dows = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  dows.forEach(d => {
    const el = document.createElement('div');
    el.className = 'dow';
    el.textContent = d;
    grid.appendChild(el);
  });

  const year = 2027;
  const month = 4; // May (0-indexed)
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const el = document.createElement('div');
    el.className = 'day empty';
    el.setAttribute('aria-hidden', 'true');
    grid.appendChild(el);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const el = document.createElement('div');
    el.className = 'day';
    el.textContent = d;
    el.setAttribute('aria-label', `May ${d}, 2027`);

    if (d === 20) {
      el.classList.add('highlight');
      el.setAttribute('aria-current', 'date');
      el.title = 'Our Wedding Day — Thursday, May 20, 2027';
    }
    grid.appendChild(el);
  }

  const remainder = (firstDay + daysInMonth) % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) {
      const el = document.createElement('div');
      el.className = 'day empty';
      el.setAttribute('aria-hidden', 'true');
      grid.appendChild(el);
    }
  }
})();

/* ============================================================
   ⏳ COUNTDOWN
   ============================================================ */
(function countdown() {
  const target = new Date('2027-05-20T11:00:00+05:30').getTime();
  const daysEl  = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl  = document.getElementById('cdMins');
  const secsEl  = document.getElementById('cdSecs');

  if (!daysEl) return;

  const pad = n => String(n).padStart(2, '0');

  function tick() {
    const now = Date.now();
    let diff = target - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const mins = Math.floor(diff / 60000);
    diff -= mins * 60000;
    const secs = Math.floor(diff / 1000);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(mins);
    secsEl.textContent = pad(secs);
  }

  tick();
  setInterval(tick, 1000);
})();

/* ============================================================
   📆 ADD TO CALENDAR (.ics)
   ============================================================ */
(function addToCalendar() {
  const btn = document.getElementById('addCal');
  if (!btn) return;

  const toICSDate = date =>
    date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  btn.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kaushalya & Dilini//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@kaushalya-dilini.wedding',
      'DTSTAMP:' + toICSDate(new Date()),
      'DTSTART:20270520T053000Z',
      'DTEND:20270520T103000Z',
      "SUMMARY:Kaushalya & Dilini's Wedding",
      'LOCATION:Paradise Inn\\, Bolgoda',
      'DESCRIPTION:We joyfully invite you to celebrate our wedding.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Kaushalya-Dilini-Wedding.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();

/* ============================================================
   🔗 SMOOTH SCROLL
   ============================================================ */
document.querySelectorAll('[data-scroll]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ============================================================
   💌 RSVP FORM — GOOGLE FORMS
   ============================================================ */
(function rsvpForm() {
  const form = document.getElementById('rsvpForm');
  if (!form) return;

  const nameInput    = document.getElementById('rsvpName');
  const guestsInput  = document.getElementById('rsvpGuests');
  const guestsField  = document.getElementById('guestsField');
  const messageInput = document.getElementById('rsvpMessage');
  const messageLabel = document.getElementById('messageLabel');
  const errorEl      = document.getElementById('formError');
  const submitBtn    = document.getElementById('submitBtn');
  const successEl    = document.getElementById('rsvpSuccess');
  const successName  = document.getElementById('successName');
  const successMsg   = document.getElementById('successMessage');
  const successNote  = document.getElementById('successNote');

  const attendingRadios = form.querySelectorAll('input[name="attending"]');

  function ensureHiddenIframe() {
    let iframe = document.getElementById('gformTarget');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.name = 'gform_target';
      iframe.id = 'gformTarget';
      iframe.style.display = 'none';
      iframe.setAttribute('aria-hidden', 'true');
      document.body.appendChild(iframe);
    }
    return iframe;
  }

  function getAttending() {
    const checked = form.querySelector('input[name="attending"]:checked');
    return checked ? checked.value : '';
  }

  function syncAttendingUI() {
    const attending = getAttending();
    const attendingYes = attending === 'Yes';

    guestsField.classList.toggle('hidden', !attendingYes);

    if (attendingYes) {
      messageLabel.innerHTML = 'Message or Wish <span class="opt">(optional)</span>';
    } else if (attending === 'No') {
      messageLabel.innerHTML = 'Leave a wish for the couple <span class="opt">(optional)</span>';
    } else {
      messageLabel.innerHTML = 'Message or Wish <span class="opt">(optional)</span>';
    }
  }

  attendingRadios.forEach(r => r.addEventListener('change', syncAttendingUI));
  syncAttendingUI();

  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      let v = parseInt(guestsInput.value || '1', 10);
      if (isNaN(v)) v = 1;
      v = Math.min(10, Math.max(1, v + Number(btn.dataset.step)));
      guestsInput.value = v;
    });
  });

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.classList.add('show');
  }
  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.remove('show');
  }

  function submitToGoogleForm(data) {
    const cfg = RSVP_CONFIG.googleForm || {};
    const url = (cfg.formResponseUrl || '').trim();
    if (!url) return Promise.resolve({ ok: false });

    ensureHiddenIframe();

    const entries = cfg.entries || {};
    const attendingText =
      data.attending === 'Yes'
        ? (cfg.attendingYesValue || 'Joyfully accepts')
        : (cfg.attendingNoValue  || 'Regretfully declines');

    const fields = {};
    if (entries.name)      fields[entries.name]      = data.name;
    if (entries.attending) fields[entries.attending] = attendingText;
    if (entries.guests)    fields[entries.guests]    = data.attending === 'Yes' ? String(data.guests) : '0';
    if (entries.message)   fields[entries.message]   = data.message || '';

    const hiddenForm = document.createElement('form');
    hiddenForm.action = url;
    hiddenForm.method = 'POST';
    hiddenForm.target = 'gform_target';
    hiddenForm.style.display = 'none';

    Object.keys(fields).forEach(key => {
      if (!key) return;
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = fields[key];
      hiddenForm.appendChild(input);
    });

    document.body.appendChild(hiddenForm);
    hiddenForm.submit();
    setTimeout(() => hiddenForm.remove(), 1500);

    return Promise.resolve({ ok: true });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const name = nameInput.value.trim();
    const attending = getAttending();
    let guests = parseInt(guestsInput.value, 10);
    const message = messageInput.value.trim();

    if (!name) {
      showError('Please share your name.');
      nameInput.focus();
      return;
    }

    if (!attending) {
      showError('Please let us know whether you can join us.');
      return;
    }

    if (attending === 'Yes') {
      if (isNaN(guests) || guests < 1) guests = 1;
      if (guests > 10) guests = 10;
      guestsInput.value = guests;
    } else {
      guests = 0;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    let result = { ok: false };
    try {
      result = await submitToGoogleForm({ name, attending, guests, message });
    } catch {
      result = { ok: false };
    }

    await new Promise(resolve => setTimeout(resolve, 600));

    form.style.display = 'none';
    successEl.classList.add('show');

    successName.textContent = name.split(' ')[0] || name;

    if (attending === 'Yes') {
      successMsg.textContent =
        `We're delighted you can join us${guests > 1 ? ` with ${guests} guests` : ''}. ` +
        `Your RSVP has been saved for the hosts.`;
    } else {
      successMsg.textContent =
        `Thank you for letting us know. We'll miss you, but we appreciate your wishes.`;
    }

    if (successNote) {
      successNote.textContent = result.ok
        ? 'Your response has been recorded automatically.'
        : 'Something went wrong. Please try again.';
    }
  });
})();

/* ============================================================
   ✨ SCROLL REVEAL
   ============================================================ */
(function revealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => io.observe(el));
})();

/* ============================================================
   🔁 REPLAY HERO CARD ANIMATION ON DOUBLE-CLICK
   ============================================================ */
document.querySelector('.card')?.addEventListener('dblclick', () => {
  document.querySelectorAll('.card *').forEach(el => {
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  });
});

/* ============================================================
   🌸 FLOATING PETALS & HEARTS (FALLING)
   ============================================================ */
function createPetals(host, count, className) {
  if (!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rand = (min, max) => Math.random() * (max - min) + min;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = `${className} ${Math.random() < 0.3 ? 'heart' : 'petal'}`;

    el.style.setProperty('--x', rand(0, 100).toFixed(2) + '%');
    el.style.setProperty('--size', rand(8, 18).toFixed(1) + 'px');
    el.style.setProperty('--dur', rand(16, 30).toFixed(1) + 's');
    el.style.setProperty('--delay', (-rand(0, 30)).toFixed(1) + 's');
    el.style.setProperty('--sway', rand(2, 7).toFixed(1) + 'vw');

    host.appendChild(el);
  }
}

(function initPetals() {
  const isSmall = window.matchMedia('(max-width: 700px)').matches;

  createPetals(document.querySelector('.hero-petals'), isSmall ? 12 : 26, 'floater');
  createPetals(document.getElementById('sitePetals'), isSmall ? 10 : 22, 's-floater');
})();

/* ============================================================
   💌 ENVELOPE INTRO
   ============================================================ */
(function envelopeIntro() {
  const intro   = document.getElementById('envIntro');
  if (!intro) return;

  const waxSeal = document.getElementById('envWaxSeal');
  const envelope = document.getElementById('envEnvelope');
  const openBtn = document.getElementById('envOpenInvitation');

  document.body.classList.add('env-locked');
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  function openEnvelope() {
    if (intro.classList.contains('is-opened')) return;
    intro.classList.add('is-opened');
  }

  function enterInvitation() {
    intro.classList.add('env-hidden');
    document.body.classList.remove('env-locked');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.body.style.position = '';

    setTimeout(() => intro.remove(), 950);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  waxSeal?.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  envelope?.addEventListener('click', () => {
    if (!intro.classList.contains('is-opened')) openEnvelope();
  });

  envelope?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!intro.classList.contains('is-opened')) openEnvelope();
    }
  });

  openBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    enterInvitation();
  });
})();