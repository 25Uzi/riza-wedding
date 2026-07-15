import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EVENTS,
  createCalendarFile,
  whatsappUrl,
  nextEventCountdown,
  selectInvitedEvents,
  invitationEventValue
} from '../src/invitation.js';

test('contains the three source-verified wedding events in chronological order', () => {
  assert.deepEqual(EVENTS.map((event) => event.id), ['mehendi', 'nikkah', 'reception']);
  assert.equal(EVENTS[0].start, '2026-08-15T18:00:00+05:30');
  assert.equal(EVENTS[1].start, '2026-08-16T17:00:00+05:30');
  assert.equal(EVENTS[2].start, '2026-08-16T18:00:00+05:30');
  assert.ok(EVENTS.every((event) => event.venue.includes('Malabar Marina')));
});

test('calendar export includes escaped event content and an India-time timestamp', () => {
  const ics = createCalendarFile(EVENTS[0]);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART:20260815T123000Z/);
  assert.match(ics, /SUMMARY:Riza’s Mehendi Night/);
  assert.match(ics, /LOCATION:Malabar Marina Convention Centre\\, Cheruvannur\\, Calicut/);
});

test('WhatsApp RSVP link is prefilled without exposing guest data to a server', () => {
  const url = whatsappUrl({ name: 'The Rahman Family', attendance: 'attending', guests: '4' });
  assert.match(url, /^https:\/\/wa\.me\/91997000099\?text=/);
  assert.ok(decodeURIComponent(url).includes('The Rahman Family'));
  assert.ok(decodeURIComponent(url).includes('4 guest'));
});

test('countdown clamps to zero after the first event begins', () => {
  assert.deepEqual(nextEventCountdown(new Date('2026-08-15T12:30:01Z')), { days: 0, hours: 0, minutes: 0 });
});

test('event-specific links expose only the celebrations named in the link', () => {
  assert.deepEqual(selectInvitedEvents(null).map((event) => event.id), ['mehendi', 'nikkah', 'reception']);
  assert.deepEqual(selectInvitedEvents('mehendi').map((event) => event.id), ['mehendi']);
  assert.deepEqual(selectInvitedEvents('nikkah,reception').map((event) => event.id), ['nikkah', 'reception']);
  assert.deepEqual(selectInvitedEvents('reception,unknown,reception').map((event) => event.id), ['reception']);
  assert.deepEqual(selectInvitedEvents('unknown'), []);
});

test('countdown can target the first celebration on an event-specific invitation', () => {
  const now = new Date('2026-08-16T11:00:00Z');
  assert.deepEqual(nextEventCountdown(now, EVENTS[1]), { days: 0, hours: 0, minutes: 30 });
});

test('event-specific pages select their event while an explicit query can select a combination', () => {
  assert.equal(invitationEventValue(null, '/mehendi/'), 'mehendi');
  assert.equal(invitationEventValue(null, '/nikkah'), 'nikkah');
  assert.equal(invitationEventValue(null, '/reception/'), 'reception');
  assert.equal(invitationEventValue('nikkah,reception', '/mehendi/'), 'nikkah,reception');
  assert.equal(invitationEventValue(null, '/'), null);
});
