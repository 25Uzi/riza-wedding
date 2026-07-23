import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, normalizeRsvpPayload, saveRsvp } from '../src/rsvp-store.js';

test('normalizes RSVP data to canonical event IDs and a compact phone number', () => {
  assert.deepEqual(normalizeRsvpPayload({
    name: '  The Rahman Family  ',
    phone: '+91 9947 000099',
    attendance: 'attending',
    event: 'nikkah,reception,nikkah',
    guests: '4',
    note: '  Looking forward to it.  '
  }, '/nikkah/'), {
    guest_name: 'The Rahman Family',
    phone: '+919947000099',
    attendance: 'attending',
    event_ids: ['nikkah', 'reception'],
    guest_count: 4,
    note: 'Looking forward to it.',
    source_route: '/nikkah/'
  });
});

test('rejects invalid phones, events, attendance values, and guest counts', () => {
  assert.throws(() => normalizePhone('not a phone'), /valid mobile number/);
  assert.throws(() => normalizeRsvpPayload({ name: 'Guest', phone: '9947000099', attendance: 'maybe', event: 'nikkah', guests: '1' }), /attendance/);
  assert.throws(() => normalizeRsvpPayload({ name: 'Guest', phone: '9947000099', attendance: 'attending', event: 'private-party', guests: '1' }), /celebration/);
  assert.throws(() => normalizeRsvpPayload({ name: 'Guest', phone: '9947000099', attendance: 'attending', event: 'nikkah', guests: '40' }), /between 1 and 20/);
});

test('saves RSVP data through the same-origin API without exposing Supabase to the browser', async () => {
  let request;
  await saveRsvp({ guest_name: 'Guest' }, {
    fetchImpl: async (url, options) => {
      request = { url, options };
      return { ok: true, status: 204 };
    }
  });

  assert.equal(request.url, '/api/rsvp');
  assert.equal(request.options.method, 'POST');
  assert.equal(JSON.parse(request.options.body).guest_name, 'Guest');
});

test('reports a storage failure when the RSVP API rejects the insert', async () => {
  await assert.rejects(
    saveRsvp({ guest_name: 'Guest' }, { fetchImpl: async () => ({ ok: false, status: 502 }) }),
    /HTTP 502/
  );
});

test('turns browser network failures into a guest-safe storage error', async () => {
  await assert.rejects(
    saveRsvp({ guest_name: 'Guest' }, { fetchImpl: async () => { throw new TypeError('Load failed'); } }),
    /Unable to reach the RSVP service/
  );
});
