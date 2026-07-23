export const MAP_URL = 'https://maps.app.goo.gl/nZrbYtA4sNXXJUcN7';
export const RSVP_NUMBER = '919947000099';
export const RSVP_DISPLAY = '+91 9947 000099';
export const RSVP_TEL_URL = 'tel:+919947000099';

export const EVENTS = [
  {
    id: 'mehendi',
    eyebrow: 'Join us to celebrate',
    title: 'Riza’s Mehendi Night',
    dateLabel: 'Saturday · 15 August 2026',
    timeLabel: '6:00 PM',
    start: '2026-08-15T18:00:00+05:30',
    end: '2026-08-15T22:00:00+05:30',
    venue: 'Malabar Marina Convention Centre, Cheruvannur, Calicut',
    image: '/assets/mehendi-card-2026-07-21.jpg',
    tone: 'rose'
  },
  {
    id: 'nikkah',
    eyebrow: 'In the name of Allah, the Most Gracious, the Most Merciful',
    title: 'The Nikkah',
    dateLabel: 'Sunday · 16 August 2026',
    timeLabel: '4:30 PM',
    start: '2026-08-16T16:30:00+05:30',
    end: '2026-08-16T18:00:00+05:30',
    venue: 'Malabar Marina Convention Centre, Cheruvannur, Calicut',
    image: '/assets/nikkah-card-2026-07-22.jpg',
    tone: 'gold'
  },
  {
    id: 'reception',
    eyebrow: 'You are cordially invited to the',
    title: 'Wedding Reception',
    dateLabel: 'Sunday · 16 August 2026',
    timeLabel: '6:00 PM to 9:00 PM',
    start: '2026-08-16T18:00:00+05:30',
    end: '2026-08-16T21:00:00+05:30',
    venue: 'Malabar Marina Convention Centre, Cheruvannur, Calicut',
    image: '/assets/reception-card-2026-07-22.jpg',
    tone: 'sage'
  }
];

export function selectInvitedEvents(value) {
  if (value === null || value === undefined || value === '') return EVENTS;
  const requested = new Set(
    String(value).split(',').map((id) => id.trim().toLowerCase()).filter(Boolean)
  );
  return EVENTS.filter((event) => requested.has(event.id));
}

export function invitationEventValue(queryValue, pathname = '/') {
  if (queryValue) return queryValue;
  const route = String(pathname).split('/').filter(Boolean)[0]?.toLowerCase();
  return EVENTS.some((event) => event.id === route) ? route : null;
}

const icsEscape = (value) => String(value)
  .replaceAll('\\', '\\\\')
  .replaceAll(';', '\\;')
  .replaceAll(',', '\\,')
  .replaceAll('\n', '\\n');

const utcStamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

export function createCalendarFile(event) {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Riza & Ajil//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}-2026@riza-ajil.wedding`,
    `DTSTAMP:${now}`,
    `DTSTART:${utcStamp(event.start)}`,
    `DTEND:${utcStamp(event.end)}`,
    `SUMMARY:${icsEscape(event.title)}`,
    `LOCATION:${icsEscape(event.venue)}`,
    `DESCRIPTION:${icsEscape(`Wedding celebration of Riza Mariyam and Ajil Muhammed. Map: ${MAP_URL}`)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

export function downloadCalendar(event) {
  const blob = new Blob([createCalendarFile(event)], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `riza-ajil-${event.id}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function whatsappUrl({ name = '', phone = '', attendance = 'attending', guests = '1', event = 'the wedding celebrations' } = {}) {
  const response = attendance === 'attending'
    ? `will be attending ${event} with ${guests} guest${String(guests) === '1' ? '' : 's'}`
    : `will not be able to attend ${event}`;
  const contact = phone ? ` Contact: ${phone}.` : '';
  const message = `Assalamu Alaikum, ${name || 'our family'} ${response}.${contact} With warm regards.`;
  return `https://wa.me/${RSVP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function invitationShareText(events = EVENTS) {
  const details = 'Open the invitation for celebration details, directions and RSVP.';
  if (events.length !== 1) {
    return `With the blessings of our families, we warmly invite you to celebrate the wedding of Riza Mariyam & Ajil Muhammed in Calicut on 15–16 August 2026. ${details}`;
  }

  const event = events[0];
  const invitation = event.id === 'mehendi'
    ? 'Riza’s Mehendi Night'
    : event.id === 'nikkah'
      ? 'the Nikkah of Riza Mariyam & Ajil Muhammed'
      : 'the Wedding Reception of Riza Mariyam & Ajil Muhammed';
  const date = event.dateLabel.replace(' · ', ', ');
  return `With the blessings of our families, we warmly invite you to ${invitation} on ${date} at ${event.timeLabel} in Calicut. ${details}`;
}

export function nextEventCountdown(now = new Date(), event = EVENTS[0]) {
  const target = new Date(event.start);
  const remaining = Math.max(0, target.getTime() - now.getTime());
  const minutes = Math.floor(remaining / 60000);
  return {
    days: Math.floor(minutes / 1440),
    hours: Math.floor((minutes % 1440) / 60),
    minutes: minutes % 60
  };
}
