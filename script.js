/* ============================================================
   ⚙️  CONFIG — REPLACE THESE VALUES BEFORE GOING LIVE
   ============================================================ */
const RSVP_CONFIG = {
  // Host WhatsApp number in international format, digits only (no + or spaces)
  whatsappNumber: '94761593096',

  // Host email address (used for the mailto: fallback)
  hostEmail: 'dilinilakshika977@gmail.com',

  // Formspree endpoint (create a free form at https://formspree.io and paste it here)
  // Example: 'https://formspree.io/f/abcdwxyz'
  // If left empty, the form falls back to opening the guest's mail app.
  formspreeEndpoint: ''
};

/* ---------- Calendar grid for May 2027 ---------- */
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

  const total = firstDay + daysInMonth;
  const remainder = total % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) {
      const el = document.createElement('div');
      el.className = 'day empty';
      el.setAttribute('aria-hidden', 'true');
      grid.appendChild(el);
    }
  }
})();

/* ---------- Countdown ---------- */
(function countdown() {
  const target = new Date('2027-05-20T11:00:00+05:30').getTime();
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMins');
  const secsEl = document.getElementById('cdSecs');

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

/* ---------- Add to Calendar (.ics download) ---------- */
(function addToCalendar() {
  const btn = document.getElementById('addCal');
  if (!btn) return;

  function toICSDate(date) {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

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

/* ---------- Smooth scroll for RSVP buttons ---------- */
document.querySelectorAll('[data-scroll]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ============================================================
   RSVP FORM LOGIC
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
  const waAgain      = document.getElementById('waAgain');
  const successNote  = document.getElementById('successNote');

  const attendingRadios = form.querySelectorAll('input[name="attending"]');

  /* --- Toggle guests + message label based on attending --- */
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

  /* --- Guest stepper --- */
  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      let v = parseInt(guestsInput.value || '1', 10);
      if (isNaN(v)) v = 1;
      v = Math.min(10, Math.max(1, v + Number(btn.dataset.step)));
      guestsInput.value = v;
    });
  });

  /* --- Helpers --- */
  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.classList.add('show');
  }
  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.remove('show');
  }

  function buildPlainMessage(data) {
    const lines = [
      'Wedding RSVP — Kaushalya & Dilini',
      'Date: Thursday, May 20, 2027',
      '',
      `Name: ${data.name}`,
      `Attending: ${data.attending}`
    ];
    if (data.attending === 'Yes') {
      lines.push(`Guests: ${data.guests}`);
    }
    if (data.message) {
      lines.push('', `Message: ${data.message}`);
    }
    return lines.join('\n');
  }

  function buildWhatsAppMessage(data) {
    const lines = [
      '💍 *Wedding RSVP — Kaushalya & Dilini*',
      '',
      `👤 *Name:* ${data.name}`,
      `✅ *Attending:* ${data.attending}`
    ];
    if (data.attending === 'Yes') {
      lines.push(`👥 *Guests:* ${data.guests}`);
    }
    if (data.message) {
      lines.push('', `💌 *Message:* ${data.message}`);
    }
    return lines.join('\n');
  }

  function buildWhatsAppUrl(data) {
    const number = RSVP_CONFIG.whatsappNumber.replace(/\D/g, '');
    return `https://wa.me/${number}?text=${encodeURIComponent(buildWhatsAppMessage(data))}`;
  }

  function buildMailtoUrl(data) {
    const subject = encodeURIComponent(`Wedding RSVP — ${data.name}`);
    const body = encodeURIComponent(buildPlainMessage(data));
    return `mailto:${RSVP_CONFIG.hostEmail}?subject=${subject}&body=${body}`;
  }

  async function sendEmail(data) {
    const endpoint = (RSVP_CONFIG.formspreeEndpoint || '').trim();

    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            _subject: `Wedding RSVP — ${data.name}`,
            name: data.name,
            attending: data.attending,
            guests: data.attending === 'Yes' ? data.guests : 0,
            message: data.message || '(no message)',
            event: 'Kaushalya & Dilini — May 20, 2027'
          })
        });
        if (res.ok) return { ok: true, method: 'formspree' };
      } catch (err) {
        // fall through to mailto fallback
      }
    }

    // Fallback: open the guest's mail client addressed to the host
    window.location.href = buildMailtoUrl(data);
    return { ok: true, method: 'mailto' };
  }

  /* --- Submit --- */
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

    const data = {
      name,
      attending,
      guests,
      message
    };

    /* Open WhatsApp synchronously so popup blockers don't interfere */
    const waUrl = buildWhatsAppUrl(data);
    waAgain.href = waUrl;

    let waOpened = false;
    try {
      const win = window.open(waUrl, '_blank', 'noopener');
      waOpened = !!win;
    } catch (err) {
      waOpened = false;
    }

    /* Disable button while sending */
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    /* Send email (Formspree or mailto fallback) */
    let emailResult = { ok: false, method: 'none' };
    try {
      emailResult = await sendEmail(data);
    } catch (err) {
      emailResult = { ok: false, method: 'error' };
    }

    /* Show success state */
    form.style.display = 'none';
    successEl.classList.add('show');

    successName.textContent = name.split(' ')[0] || name;

    if (attending === 'Yes') {
      successMsg.textContent =
        `We're delighted you can join us${guests > 1 ? ` with ${guests} guests` : ''}. ` +
        `Your RSVP has been sent to the hosts.`;
    } else {
      successMsg.textContent =
        `Thank you for letting us know. We'll miss you, but we appreciate your wishes.`;
    }

    if (waOpened && emailResult.ok) {
      successNote.textContent = 'Your RSVP has been sent by email and WhatsApp.';
    } else if (!waOpened && emailResult.ok) {
      successNote.textContent = 'Your RSVP has been sent by email. Tap the button above to also message us on WhatsApp.';
    } else if (waOpened && !emailResult.ok) {
      successNote.textContent = 'WhatsApp is ready to send. The email could not be sent automatically — please contact the hosts directly if needed.';
    } else {
      successNote.textContent = 'Please tap the button above to send your RSVP on WhatsApp.';
    }
  });
})();

/* ---------- Scroll reveal ---------- */
(function revealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => io.observe(el));
})();

/* ---------- Replay card animations on double-click ---------- */
document.querySelector('.card')?.addEventListener('dblclick', () => {
  document.querySelectorAll('.card *').forEach(el => {
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  });
});
/* ---------- Floating petals & hearts around the hero card ---------- */
(function heroPetals() {
  const host = document.querySelector('.hero-petals');
  if (!host) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const isSmall = window.matchMedia('(max-width: 899px)').matches;
  const count = isSmall ? 12 : 26;
  const rand = (min, max) => Math.random() * (max - min) + min;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'floater ' + (Math.random() < 0.35 ? 'heart' : 'petal');

    el.style.setProperty('--x', rand(0, 100).toFixed(2) + '%');
    el.style.setProperty('--size', rand(9, 20).toFixed(1) + 'px');
    el.style.setProperty('--dur', rand(15, 26).toFixed(1) + 's');
    el.style.setProperty('--delay', (-rand(0, 26)).toFixed(1) + 's');
    el.style.setProperty('--sway', rand(2, 7).toFixed(1) + 'vh');

    host.appendChild(el);
  }
})();