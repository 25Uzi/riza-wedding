import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/rsvp.js';

const validPayload = {
  guest_name: 'System Verification',
  phone: '+919999999999',
  attendance: 'attending',
  event_ids: ['nikkah'],
  guest_count: 1,
  note: null,
  source_route: '/verification'
};

function createResponse() {
  return {
    headers: new Map(),
    statusCode: 200,
    payload: undefined,
    ended: false,
    setHeader(name, value) { this.headers.set(name, value); },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.payload = payload; return this; },
    end() { this.ended = true; return this; }
  };
}

test('RSVP API rejects methods other than POST', async () => {
  const response = createResponse();
  await handler({ method: 'GET' }, response);
  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.get('Allow'), 'POST');
});

test('RSVP API rejects malformed payloads before contacting Supabase', async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; };
  try {
    const response = createResponse();
    await handler({ method: 'POST', body: { ...validPayload, guest_count: 0 } }, response);
    assert.equal(response.statusCode, 400);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('RSVP API forwards a valid submission and returns no personal data', async () => {
  const originalFetch = globalThis.fetch;
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return { ok: true, status: 201 };
  };
  try {
    const response = createResponse();
    await handler({ method: 'POST', body: validPayload }, response);
    assert.equal(response.statusCode, 204);
    assert.equal(response.ended, true);
    assert.match(request.url, /supabase\.co\/rest\/v1\/wedding_rsvps$/);
    assert.equal(request.options.headers.Prefer, 'return=minimal');
    assert.deepEqual(JSON.parse(request.options.body), validPayload);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('RSVP API hides upstream failures from guests', async () => {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  globalThis.fetch = async () => ({ ok: false, status: 401 });
  console.error = () => {};
  try {
    const response = createResponse();
    await handler({ method: 'POST', body: validPayload }, response);
    assert.equal(response.statusCode, 502);
    assert.deepEqual(response.payload, { error: 'RSVP storage unavailable' });
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});
