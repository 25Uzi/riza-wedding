import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/memories.js';

const photo = { name: 'family.jpg', type: 'image/jpeg', size: 2048 };

function createRequest(body, method = 'POST') {
  return { method, body, headers: { 'x-forwarded-for': `test-${Math.random()}` }, socket: {} };
}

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

test('memory API rejects unsupported methods and malformed files', async () => {
  const methodResponse = createResponse();
  await handler(createRequest(null, 'GET'), methodResponse);
  assert.equal(methodResponse.statusCode, 405);
  assert.equal(methodResponse.headers.get('Allow'), 'POST');

  const invalidResponse = createResponse();
  await handler(createRequest({ action: 'prepare', event_id: 'nikkah', files: [] }), invalidResponse);
  assert.equal(invalidResponse.statusCode, 400);
});

test('memory API creates random signed upload targets without exposing a readable bucket', async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    return {
      ok: true,
      status: 200,
      async json() {
        const path = new URL(url).pathname.replace('/storage/v1', '');
        return { url: `${path}?token=verification-token` };
      }
    };
  };

  try {
    const response = createResponse();
    await handler(createRequest({ action: 'prepare', event_id: 'nikkah', website: '', files: [photo] }), response);
    assert.equal(response.statusCode, 200);
    assert.match(response.payload.submission_id, /^[0-9a-f-]{36}$/);
    assert.equal(response.payload.uploads.length, 1);
    assert.match(response.payload.uploads[0].object_path, /^nikkah\/2026\/[0-9]{2}\/[0-9a-f-]{36}\.jpg$/);
    assert.match(response.payload.uploads[0].signed_url, /^https:\/\/xkegoutbradphuqusayh\.supabase\.co\/storage\/v1\/object\/upload\/sign\//);
    assert.equal(requests[0].options.method, 'POST');
    assert.ok(!response.payload.uploads[0].signed_url.includes('apikey'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('memory API records completed files as pending without returning private metadata', async () => {
  const originalFetch = globalThis.fetch;
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return { ok: true, status: 201 };
  };

  try {
    const response = createResponse();
    await handler(createRequest({
      action: 'complete',
      submission_id: '123e4567-e89b-42d3-a456-426614174000',
      event_id: 'reception',
      guest_name: null,
      message: null,
      gallery_permission: false,
      social_permission: false,
      consent_confirmed: true,
      source_route: '/reception/#memories',
      website: '',
      files: [{
        object_path: 'reception/2026/07/123e4567-e89b-42d3-a456-426614174001.jpg',
        original_name: 'family.jpg',
        mime_type: 'image/jpeg',
        size_bytes: 2048
      }]
    }), response);

    assert.equal(response.statusCode, 204);
    assert.equal(response.ended, true);
    assert.match(request.url, /rest\/v1\/wedding_memories$/);
    assert.equal(request.options.headers.Prefer, 'return=minimal');
    const rows = JSON.parse(request.options.body);
    assert.equal(rows[0].gallery_permission, false);
    assert.equal(rows[0].social_permission, false);
    assert.ok(!Object.hasOwn(rows[0], 'moderation_status'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('memory API silently absorbs honeypot submissions', async () => {
  const response = createResponse();
  await handler(createRequest({
    action: 'prepare', event_id: 'mehendi', website: 'spam.example', files: [photo]
  }), response);
  assert.equal(response.statusCode, 204);
  assert.equal(response.ended, true);
});
