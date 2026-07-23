import { randomUUID } from 'node:crypto';

const SUPABASE_URL = 'https://xkegoutbradphuqusayh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_-Gk2S-mlPJ7nbCG0iPUmtw_o6NP46l3';
const MEMORY_TABLE = 'wedding_memories';
const MEMORY_BUCKET = 'wedding-memories';
const ALLOWED_EVENTS = new Set(['mehendi', 'nikkah', 'reception']);
const TYPE_TO_EXTENSION = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/heic', 'heic'],
  ['image/heif', 'heif'],
  ['video/mp4', 'mp4'],
  ['video/quicktime', 'mov']
]);
const MAX_FILES = 8;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_TOTAL_BYTES = 300 * 1024 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PATH_PATTERN = /^(mehendi|nikkah|reception)\/2026\/[0-9]{2}\/[0-9a-f-]{36}\.(jpg|png|webp|heic|heif|mp4|mov)$/i;
const requestWindows = new Map();

function setResponseHeaders(response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
}

function supabaseHeaders(prefer) {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
    'Content-Type': 'application/json',
    ...(prefer ? { Prefer: prefer } : {})
  };
}

function clientAddress(request) {
  return String(request.headers?.['x-forwarded-for'] || request.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim()
    .slice(0, 80);
}

function withinRateLimit(request) {
  const address = clientAddress(request);
  const now = Date.now();
  const recent = (requestWindows.get(address) || []).filter((timestamp) => now - timestamp < 10 * 60 * 1000);
  if (recent.length >= 20) return false;
  recent.push(now);
  requestWindows.set(address, recent);
  if (requestWindows.size > 500) {
    for (const [key, timestamps] of requestWindows) {
      if (!timestamps.some((timestamp) => now - timestamp < 10 * 60 * 1000)) requestWindows.delete(key);
    }
  }
  return true;
}

function sizeLimit(type) {
  if (type.startsWith('image/')) return MAX_IMAGE_BYTES;
  if (type.startsWith('video/')) return MAX_VIDEO_BYTES;
  return 0;
}

function validFile(file) {
  const limit = sizeLimit(String(file?.type || ''));
  return file
    && typeof file.name === 'string'
    && file.name.length >= 1
    && file.name.length <= 180
    && TYPE_TO_EXTENSION.has(file.type)
    && Number.isInteger(file.size)
    && file.size >= 1
    && file.size <= limit;
}

function validPrepare(payload) {
  return payload
    && payload.action === 'prepare'
    && ALLOWED_EVENTS.has(payload.event_id)
    && (!payload.website || typeof payload.website === 'string')
    && Array.isArray(payload.files)
    && payload.files.length >= 1
    && payload.files.length <= MAX_FILES
    && payload.files.every(validFile)
    && payload.files.reduce((total, file) => total + file.size, 0) <= MAX_TOTAL_BYTES;
}

function validCompletedFile(file, eventId) {
  return validFile({ name: file?.original_name, type: file?.mime_type, size: file?.size_bytes })
    && typeof file.object_path === 'string'
    && PATH_PATTERN.test(file.object_path)
    && file.object_path.startsWith(`${eventId}/`);
}

function validComplete(payload) {
  return payload
    && payload.action === 'complete'
    && UUID_PATTERN.test(String(payload.submission_id || ''))
    && ALLOWED_EVENTS.has(payload.event_id)
    && (payload.guest_name === null || (typeof payload.guest_name === 'string' && payload.guest_name.length <= 80))
    && (payload.message === null || (typeof payload.message === 'string' && payload.message.length <= 500))
    && typeof payload.gallery_permission === 'boolean'
    && typeof payload.social_permission === 'boolean'
    && payload.consent_confirmed === true
    && typeof payload.source_route === 'string'
    && payload.source_route.length >= 1
    && payload.source_route.length <= 120
    && (!payload.website || typeof payload.website === 'string')
    && Array.isArray(payload.files)
    && payload.files.length >= 1
    && payload.files.length <= MAX_FILES
    && payload.files.every((file) => validCompletedFile(file, payload.event_id));
}

async function prepareUploads(payload, response) {
  if (payload.website) return response.status(204).end();
  const submissionId = randomUUID();
  const month = String(new Date().getUTCMonth() + 1).padStart(2, '0');

  try {
    const uploads = await Promise.all(payload.files.map(async (file) => {
      const extension = TYPE_TO_EXTENSION.get(file.type);
      const objectPath = `${payload.event_id}/2026/${month}/${randomUUID()}.${extension}`;
      const upstream = await fetch(
        `${SUPABASE_URL}/storage/v1/object/upload/sign/${MEMORY_BUCKET}/${objectPath}`,
        { method: 'POST', headers: supabaseHeaders(), body: '{}' }
      );
      if (!upstream.ok) throw new Error(`Storage signing returned ${upstream.status}`);
      const data = await upstream.json();
      if (typeof data.url !== 'string' || !data.url.startsWith('/object/upload/sign/')) {
        throw new Error('Storage signing returned an invalid URL');
      }
      return {
        object_path: objectPath,
        signed_url: `${SUPABASE_URL}/storage/v1${data.url}`
      };
    }));

    return response.status(200).json({ submission_id: submissionId, uploads });
  } catch (error) {
    console.error('Memory upload preparation failed', { message: error?.message });
    return response.status(503).json({ error: 'Private memory storage is unavailable' });
  }
}

async function completeSubmission(payload, response) {
  if (payload.website) return response.status(204).end();
  const rows = payload.files.map((file) => ({
    submission_id: payload.submission_id,
    event_id: payload.event_id,
    guest_name: payload.guest_name,
    message: payload.message,
    object_path: file.object_path,
    original_name: file.original_name,
    mime_type: file.mime_type,
    size_bytes: file.size_bytes,
    gallery_permission: payload.gallery_permission,
    social_permission: payload.social_permission,
    consent_confirmed: true,
    source_route: payload.source_route
  }));

  try {
    const upstream = await fetch(`${SUPABASE_URL}/rest/v1/${MEMORY_TABLE}`, {
      method: 'POST',
      headers: supabaseHeaders('return=minimal'),
      body: JSON.stringify(rows)
    });
    if (!upstream.ok) throw new Error(`Memory record insert returned ${upstream.status}`);
    return response.status(204).end();
  } catch (error) {
    console.error('Memory record completion failed', { message: error?.message });
    return response.status(503).json({ error: 'Private memory storage is unavailable' });
  }
}

export default async function handler(request, response) {
  setResponseHeaders(response);
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }
  if (!withinRateLimit(request)) return response.status(429).json({ error: 'Please wait before trying again' });

  const payload = request.body;
  if (payload?.action === 'prepare') {
    if (!validPrepare(payload)) return response.status(400).json({ error: 'Invalid upload request' });
    return prepareUploads(payload, response);
  }
  if (payload?.action === 'complete') {
    if (!validComplete(payload)) return response.status(400).json({ error: 'Invalid memory submission' });
    return completeSubmission(payload, response);
  }
  return response.status(400).json({ error: 'Invalid memory request' });
}
