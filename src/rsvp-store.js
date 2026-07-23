const ALLOWED_ATTENDANCE = new Set(['attending', 'declined']);
const ALLOWED_EVENTS = new Set(['mehendi', 'nikkah', 'reception']);

export function normalizePhone(value) {
  const trimmed = String(value || '').trim();
  if (!/^[+0-9][0-9 ()-]{6,19}$/.test(trimmed)) {
    throw new TypeError('Please enter a valid mobile number.');
  }
  return `${trimmed.startsWith('+') ? '+' : ''}${trimmed.replace(/\D/g, '')}`;
}

export function normalizeRsvpPayload(input, sourceRoute = '/') {
  const guestName = String(input.name || '').trim();
  const attendance = String(input.attendance || '');
  const eventIds = String(input.event || '')
    .split(',')
    .map((eventId) => eventId.trim().toLowerCase())
    .filter(Boolean);
  const guestCount = Number.parseInt(input.guests, 10);
  const note = String(input.note || '').trim();

  if (!guestName || guestName.length > 80) throw new TypeError('Please enter your name or family name.');
  if (!ALLOWED_ATTENDANCE.has(attendance)) throw new TypeError('Please choose an attendance response.');
  if (!eventIds.length || eventIds.some((eventId) => !ALLOWED_EVENTS.has(eventId))) {
    throw new TypeError('Please choose a valid celebration.');
  }
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
    throw new TypeError('Guest count must be between 1 and 20.');
  }
  if (note.length > 300) throw new TypeError('Please keep your note under 300 characters.');

  return {
    guest_name: guestName,
    phone: normalizePhone(input.phone),
    attendance,
    event_ids: [...new Set(eventIds)],
    guest_count: guestCount,
    note: note || null,
    source_route: String(sourceRoute || '/').slice(0, 120)
  };
}

export async function saveRsvp(payload, { fetchImpl = fetch } = {}) {
  let response;
  try {
    response = await fetchImpl('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error('Unable to reach the RSVP service.');
  }

  if (!response.ok) {
    throw new Error(`RSVP storage returned HTTP ${response.status}`);
  }
}
