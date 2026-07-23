const SUPABASE_URL = 'https://xkegoutbradphuqusayh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_-Gk2S-mlPJ7nbCG0iPUmtw_o6NP46l3';
const RSVP_TABLE = 'wedding_rsvps';
const ALLOWED_ATTENDANCE = new Set(['attending', 'declined']);
const ALLOWED_EVENTS = new Set(['mehendi', 'nikkah', 'reception']);

function isValidPayload(payload) {
  return payload
    && typeof payload.guest_name === 'string'
    && payload.guest_name.length >= 1
    && payload.guest_name.length <= 80
    && typeof payload.phone === 'string'
    && /^\+?[0-9]{7,20}$/.test(payload.phone)
    && ALLOWED_ATTENDANCE.has(payload.attendance)
    && Array.isArray(payload.event_ids)
    && payload.event_ids.length >= 1
    && payload.event_ids.length <= 3
    && payload.event_ids.every((eventId) => ALLOWED_EVENTS.has(eventId))
    && Number.isInteger(payload.guest_count)
    && payload.guest_count >= 1
    && payload.guest_count <= 20
    && (payload.note === null || (typeof payload.note === 'string' && payload.note.length <= 300))
    && typeof payload.source_route === 'string'
    && payload.source_route.length >= 1
    && payload.source_route.length <= 120;
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  if (!isValidPayload(request.body)) {
    return response.status(400).json({ error: 'Invalid RSVP details' });
  }

  try {
    const upstream = await fetch(`${SUPABASE_URL}/rest/v1/${RSVP_TABLE}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(request.body)
    });

    if (!upstream.ok) {
      console.error('Supabase RSVP insert failed', { status: upstream.status });
      return response.status(502).json({ error: 'RSVP storage unavailable' });
    }

    return response.status(204).end();
  } catch (error) {
    console.error('Supabase RSVP request failed', { message: error?.message });
    return response.status(502).json({ error: 'RSVP storage unavailable' });
  }
}
