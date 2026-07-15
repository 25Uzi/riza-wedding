import {
  MAP_URL,
  downloadCalendar,
  invitationEventValue,
  nextEventCountdown,
  selectInvitedEvents,
  whatsappUrl
} from './invitation.js';

const app = document.querySelector('#app');
const params = new URLSearchParams(location.search);
const guestName = (params.get('guest') || '').trim().slice(0, 80);
const eventValue = invitationEventValue(params.get('event'), location.pathname);
const invitedEvents = selectInvitedEvents(eventValue);

if (!invitedEvents.length) {
  app.innerHTML = `
    <section class="opening opening--invalid">
      <div class="opening__light" aria-hidden="true"></div>
      <p class="opening__overline">Riza & Ajil</p>
      <h1><span>Invitation</span></h1>
      <p class="welcome__copy">This invitation link is incomplete. Please ask the sender for the correct event link.</p>
    </section>
  `;
} else {
const isSingleEvent = invitedEvents.length === 1;
const includesMehendi = invitedEvents.some((event) => event.id === 'mehendi');
const includesNikkah = invitedEvents.some((event) => event.id === 'nikkah');
const includesSunday = invitedEvents.some((event) => event.id !== 'mehendi');
const openingDate = includesMehendi && includesSunday
  ? '15—16 · 08 · 2026'
  : includesMehendi ? '15 · 08 · 2026' : '16 · 08 · 2026';
const closingDate = includesMehendi && includesSunday
  ? '15 · 16 August 2026'
  : includesMehendi ? '15 August 2026' : '16 August 2026';
const eventPhrase = (event) => event.id === 'mehendi'
  ? 'Riza’s Mehendi Night'
  : event.id === 'nikkah' ? 'the Nikkah' : 'the Wedding Reception';
const invitationLabel = isSingleEvent ? eventPhrase(invitedEvents[0]) : 'the invited wedding celebrations';
const openingOverline = isSingleEvent ? `An invitation to ${invitationLabel}` : 'The wedding celebrations of';
const coverImage = isSingleEvent ? invitedEvents[0].image : '/assets/cover.jpg';

const eventMarkup = invitedEvents.map((event, index) => `
  <article class="event-scene event-scene--${event.tone} reveal" id="${event.id}" data-event="${event.id}">
    <div class="event-scene__wash" aria-hidden="true"></div>
    <div class="event-scene__number" aria-hidden="true">0${index + 1}</div>
    <div class="event-scene__content">
      <p class="kicker">${event.eyebrow}</p>
      <h2>${event.title}</h2>
      <div class="event-scene__date">
        <span>${event.dateLabel}</span>
        <strong>${event.timeLabel}</strong>
      </div>
      <p class="venue">Malabar Marina Convention Centre<br><span>Cheruvannur · Calicut</span></p>
      <div class="event-actions" aria-label="Actions for ${event.title}">
        <button class="pill pill--filled" type="button" data-calendar="${event.id}">Add to calendar</button>
        <a class="pill" href="${MAP_URL}" target="_blank" rel="noreferrer">Open map</a>
      </div>
    </div>
    <figure class="event-scene__card">
      <div class="event-scene__card-inner">
        <img src="${event.image}" alt="Original ${event.title} invitation card" loading="lazy" width="792" height="1109">
      </div>
    </figure>
  </article>
`).join('');

app.innerHTML = `
  <section class="opening" aria-label="Open the wedding invitation">
    <div class="opening__light" aria-hidden="true"></div>
    <p class="opening__overline">${openingOverline}</p>
    <div class="envelope-stage">
      <div class="envelope-shadow" aria-hidden="true"></div>
      <div class="envelope" aria-hidden="true">
        <div class="envelope__back"></div>
        <div class="invitation-card">
          <img src="${coverImage}" alt="" width="792" height="1109">
        </div>
        <div class="envelope__front"></div>
        <div class="envelope__flap"></div>
      </div>
      <button class="seal" type="button" aria-label="Open Riza and Ajil's invitation">
        <span class="seal__wax-edge" aria-hidden="true"></span>
        <span class="seal__grain" aria-hidden="true"></span>
        <span class="seal__rim"></span>
        <span class="seal__monogram">AR</span>
      </button>
    </div>
    <h1><span>Riza</span><i>&</i><span>Ajil</span></h1>
    <p class="opening__date">${openingDate}</p>
    <button class="open-prompt" type="button">Tap the seal to open <span aria-hidden="true">↓</span></button>
    <button class="skip-intro" type="button">Skip introduction</button>
  </section>

  <div class="invitation" aria-hidden="true">
    <header class="mini-nav">
      <a class="mini-nav__mark" href="#blessing" aria-label="Riza and Ajil invitation home">AR</a>
      <nav aria-label="Wedding events">
        ${invitedEvents.map((event) => `<a href="#${event.id}">${event.id === 'nikkah' ? 'Nikkah' : event.id === 'mehendi' ? 'Mehendi' : 'Reception'}</a>`).join('')}
      </nav>
      <button class="nav-rsvp" type="button" data-open-rsvp>RSVP</button>
    </header>

    <section class="blessing reveal" id="blessing" aria-labelledby="blessing-title">
      <div class="blessing__halo" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="blessing__frame">
        <p class="blessing__prelude">In the name of Allah</p>
        <h2 class="blessing__bismillah" id="blessing-title" lang="ar" dir="rtl">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</h2>
        <div class="blessing__ornament" aria-hidden="true"><span></span><i>✦</i><span></span></div>
        <blockquote>
          <p class="blessing__arabic" lang="ar" dir="rtl">وَمِنْ ءَايَـٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًۭا لِّتَسْكُنُوٓا۟ إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةًۭ وَرَحْمَةً ۚ إِنَّ فِى ذَٰلِكَ لَـَٔايَـٰتٍۢ لِّقَوْمٍۢ يَتَفَكَّرُونَ ٢١</p>
          <p class="blessing__translation">“And one of His signs is that He created for you spouses from among yourselves so that you may find comfort in them. And He has placed between you compassion and mercy. Surely in this are signs for people who reflect.”</p>
          <cite>Surah Ar-Rum · 30:21</cite>
        </blockquote>
      </div>
      <div class="blessing__scroll" aria-hidden="true"><span></span><small>Our story begins</small></div>
    </section>

    <section class="welcome reveal" id="welcome">
      <div class="welcome__ornament ornament" aria-hidden="true"><span></span><i>AR</i><span></span></div>
      <p class="kicker">Together with their families</p>
      <h2>Riza Mariyam <em>&</em><br>Ajil Muhammed</h2>
      <p class="welcome__copy">request the pleasure of your company at ${invitationLabel}, surrounded by the people they love.</p>
      <p class="guest-line" hidden>Especially for <strong></strong></p>
      <div class="scroll-cue" aria-hidden="true"><span></span><small>Discover the celebrations</small></div>
    </section>

    <section class="countdown reveal" aria-labelledby="countdown-title">
      <div class="countdown__flower" aria-hidden="true">✦</div>
      <p class="kicker">Until we celebrate</p>
      <h2 id="countdown-title">The celebration begins in</h2>
      <div class="countdown__numbers" aria-live="polite">
        <div><strong data-days>—</strong><span>Days</span></div>
        <div><strong data-hours>—</strong><span>Hours</span></div>
        <div><strong data-minutes>—</strong><span>Minutes</span></div>
      </div>
      <p>Calicut · Kerala</p>
    </section>

    <section class="chapters-intro reveal">
      <p class="kicker">${isSingleEvent ? 'One beautiful celebration' : `${invitedEvents.length} chapters · one beautiful beginning`}</p>
      <h2>Join us for<br>${isSingleEvent ? invitedEvents[0].title : 'the celebrations'}</h2>
      <div class="chapter-tabs" role="navigation" aria-label="Jump to an event">
        ${invitedEvents.map((event, index) => `<a href="#${event.id}"><span>0${index + 1}</span> ${event.id === 'nikkah' ? 'Nikkah' : event.id === 'mehendi' ? 'Mehendi' : 'Reception'}</a>`).join('')}
      </div>
    </section>

    ${eventMarkup}

    ${includesNikkah ? `<section class="lineage reveal" aria-labelledby="lineage-title">
      <div class="lineage__frame">
        <div class="ornament" aria-hidden="true"><span></span><i>بِسْمِ اللهِ</i><span></span></div>
        <p class="kicker">With the blessings of our families</p>
        <h2 id="lineage-title">The Nikkah of<br>Riza & Ajil</h2>
        <div class="lineage__columns">
          <p><strong>Riza Mariyam</strong><br>Daughter of Dr. Shabeer Nellikode & Rushin A</p>
          <i aria-hidden="true">&</i>
          <p><strong>Ajil Muhammed</strong><br>Son of P. Sulaiman & Nasheeda Sulaiman</p>
        </div>
        <p class="lineage__note">In the name of Allah, the Most Gracious, the Most Merciful.</p>
      </div>
    </section>` : ''}

    <section class="venue-section reveal" aria-labelledby="venue-title">
      <div class="venue-section__map" aria-hidden="true">
        <span class="route route--one"></span><span class="route route--two"></span><span class="route route--three"></span>
        <i class="map-pin"><span>AR</span></i>
      </div>
      <div class="venue-section__content">
        <p class="kicker">The venue</p>
        <h2 id="venue-title">Malabar Marina<br>Convention Centre</h2>
        <p>Cheruvannur, Calicut<br>Kerala, India</p>
        <a class="pill pill--filled" href="${MAP_URL}" target="_blank" rel="noreferrer">Get directions</a>
      </div>
    </section>

    <section class="closing reveal">
      <div class="closing__seal" aria-hidden="true">AR</div>
      <p class="kicker">Your presence is our greatest gift</p>
      <h2>Will you join us?</h2>
      <p>Kindly confirm your attendance. We cannot wait to celebrate this beautiful beginning with you.</p>
      <button class="pill pill--filled pill--large" type="button" data-open-rsvp>Confirm attendance</button>
      <button class="share-link" type="button" data-share>Share invitation</button>
      <div class="closing__rule"><span></span><i>${closingDate}</i><span></span></div>
      <p class="closing__signature">With warm regards,<br><strong>Family & Friends</strong></p>
    </section>

    <footer><span>R</span><i>&</i><span>A</span></footer>
  </div>

  <dialog class="rsvp-dialog" aria-labelledby="rsvp-title">
    <button class="dialog-close" type="button" aria-label="Close RSVP form">×</button>
    <div class="ornament" aria-hidden="true"><span></span><i>AR</i><span></span></div>
    <p class="kicker">We hope you can join us</p>
    <h2 id="rsvp-title">Confirm your attendance</h2>
    <form>
      <label>Your name or family name<input name="name" required autocomplete="name" maxlength="80"></label>
      <fieldset>
        <legend>Will you be attending?</legend>
        <label><input type="radio" name="attendance" value="attending" checked> Joyfully accepts</label>
        <label><input type="radio" name="attendance" value="declined"> Regretfully declines</label>
      </fieldset>
      <label>Which celebration?
        <select name="event">
          ${invitedEvents.length > 1 ? '<option value="the invited wedding celebrations">All invited celebrations</option>' : ''}
          ${invitedEvents.map((event) => `<option value="${eventPhrase(event)}">${event.id === 'nikkah' ? 'Nikkah' : event.id === 'mehendi' ? 'Mehendi' : 'Reception'}</option>`).join('')}
        </select>
      </label>
      <label>Number of guests<input name="guests" type="number" min="1" max="20" value="1" inputmode="numeric"></label>
      <button class="pill pill--filled pill--large" type="submit">Send RSVP on WhatsApp</button>
      <p class="form-note">Your details are not stored. This opens a pre-filled WhatsApp message.</p>
    </form>
  </dialog>

  <div class="toast" role="status" aria-live="polite"></div>
`;

const opening = document.querySelector('.opening');
const invitation = document.querySelector('.invitation');
const blessing = document.querySelector('.blessing');
const seal = document.querySelector('.seal');
const openPrompt = document.querySelector('.open-prompt');
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let opened = false;

function openInvitation({ skip = false } = {}) {
  if (opened) return;
  opened = true;
  opening.classList.add(skip || prefersReducedMotion ? 'opening--skip' : 'opening--opened');
  invitation.removeAttribute('aria-hidden');
  document.body.classList.add('is-opening');
  const delay = skip || prefersReducedMotion ? 100 : 2850;
  setTimeout(() => {
    document.body.classList.remove('is-opening');
    document.body.classList.add('is-open');
    invitation.classList.add('invitation--visible');
    invitation.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    setTimeout(() => blessing.classList.add('reveal--visible'), prefersReducedMotion ? 0 : 320);
  }, delay);
}

seal.addEventListener('click', () => openInvitation());
openPrompt.addEventListener('click', () => openInvitation());
document.querySelector('.skip-intro').addEventListener('click', () => openInvitation({ skip: true }));

if (guestName) {
  const line = document.querySelector('.guest-line');
  line.hidden = false;
  line.querySelector('strong').textContent = guestName;
  document.querySelector('.rsvp-dialog input[name="name"]').value = guestName;
}

const updateCountdown = () => {
  const countdown = nextEventCountdown(new Date(), invitedEvents[0]);
  document.querySelector('[data-days]').textContent = String(countdown.days).padStart(2, '0');
  document.querySelector('[data-hours]').textContent = String(countdown.hours).padStart(2, '0');
  document.querySelector('[data-minutes]').textContent = String(countdown.minutes).padStart(2, '0');
};
updateCountdown();
setInterval(updateCountdown, 60000);

const eventById = new Map(invitedEvents.map((event) => [event.id, event]));
document.querySelectorAll('[data-calendar]').forEach((button) => {
  button.addEventListener('click', () => downloadCalendar(eventById.get(button.dataset.calendar)));
});

const dialog = document.querySelector('.rsvp-dialog');
document.querySelectorAll('[data-open-rsvp]').forEach((button) => button.addEventListener('click', () => dialog.showModal()));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  window.open(whatsappUrl(data), '_blank', 'noopener,noreferrer');
});

document.querySelector('[data-share]').addEventListener('click', async () => {
  const shareData = {
    title: `Riza & Ajil — ${isSingleEvent ? invitedEvents[0].title : 'Wedding Invitation'}`,
    text: `Join us for ${invitationLabel} of Riza & Ajil on ${closingDate}.`,
    url: location.href
  };
  try {
    if (navigator.share) await navigator.share(shareData);
    else {
      await navigator.clipboard.writeText(location.href);
      showToast('Invitation link copied');
    }
  } catch (error) {
    if (error.name !== 'AbortError') showToast('Unable to share — please copy the page address');
  }
});

const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('toast--visible');
  toastTimer = setTimeout(() => toast.classList.remove('toast--visible'), 2600);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('reveal--visible');
  });
}, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dialog.open) dialog.close();
});
}
