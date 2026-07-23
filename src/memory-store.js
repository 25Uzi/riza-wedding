const ALLOWED_EVENTS = new Set(['mehendi', 'nikkah', 'reception']);
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
const VIDEO_TYPES = new Set(['video/mp4', 'video/quicktime']);
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_MEMORY_FILES = 8;

function allowedSize(type) {
  if (IMAGE_TYPES.has(type)) return MAX_IMAGE_BYTES;
  if (VIDEO_TYPES.has(type)) return MAX_VIDEO_BYTES;
  return 0;
}

export function validateMemoryFiles(files) {
  const selected = Array.from(files || []);
  if (!selected.length) throw new TypeError('Please choose at least one photo or video.');
  if (selected.length > MAX_MEMORY_FILES) {
    throw new TypeError(`Please upload no more than ${MAX_MEMORY_FILES} files at a time.`);
  }

  selected.forEach((file) => {
    const limit = allowedSize(file.type);
    if (!limit) throw new TypeError(`${file.name} is not a supported photo or video format.`);
    if (!Number.isInteger(file.size) || file.size < 1 || file.size > limit) {
      const size = IMAGE_TYPES.has(file.type) ? '25 MB' : '100 MB';
      throw new TypeError(`${file.name} must be smaller than ${size}.`);
    }
  });

  return selected;
}

export function normalizeMemoryDetails(input, sourceRoute = '/') {
  const eventId = String(input.event || '').trim().toLowerCase();
  const guestName = String(input.name || '').trim();
  const message = String(input.message || '').trim();

  if (!ALLOWED_EVENTS.has(eventId)) throw new TypeError('Please choose a valid celebration.');
  if (guestName.length > 80) throw new TypeError('Please keep your name under 80 characters.');
  if (message.length > 500) throw new TypeError('Please keep your message under 500 characters.');
  if (input.consent !== 'on' && input.consent !== true) {
    throw new TypeError('Please confirm that you have permission to share these files.');
  }

  return {
    event_id: eventId,
    guest_name: guestName || null,
    message: message || null,
    gallery_permission: input.gallery === 'on' || input.gallery === true,
    social_permission: input.social === 'on' || input.social === true,
    consent_confirmed: true,
    source_route: String(sourceRoute || '/').slice(0, 120),
    website: String(input.website || '')
  };
}

async function postMemory(payload, fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl('/api/memories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error('Unable to reach the private memory service.');
  }

  if (!response.ok) throw new Error('The private memory service is temporarily unavailable.');
  return response.status === 204 ? null : response.json();
}

export function uploadToSignedUrl(signedUrl, file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', signedUrl);
    request.setRequestHeader('x-upsert', 'false');
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    });
    request.addEventListener('load', () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error('A selected file could not be uploaded.'));
    });
    request.addEventListener('error', () => reject(new Error('The upload connection was interrupted.')));
    request.addEventListener('abort', () => reject(new Error('The upload was cancelled.')));

    const body = new FormData();
    body.append('cacheControl', '3600');
    body.append('', file);
    request.send(body);
  });
}

export async function saveWeddingMemories(details, files, { fetchImpl = fetch, onProgress = () => {} } = {}) {
  const selected = validateMemoryFiles(files);
  const prepared = await postMemory({
    action: 'prepare',
    event_id: details.event_id,
    website: details.website,
    files: selected.map((file) => ({ name: file.name, type: file.type, size: file.size }))
  }, fetchImpl);

  const uploaded = [];
  for (let index = 0; index < prepared.uploads.length; index += 1) {
    const file = selected[index];
    const target = prepared.uploads[index];
    await uploadToSignedUrl(target.signed_url, file, (fraction) => {
      onProgress({ index, total: selected.length, fraction, fileName: file.name });
    });
    uploaded.push({
      object_path: target.object_path,
      original_name: file.name.slice(0, 180),
      mime_type: file.type,
      size_bytes: file.size
    });
    onProgress({ index, total: selected.length, fraction: 1, fileName: file.name });
  }

  await postMemory({
    action: 'complete',
    submission_id: prepared.submission_id,
    ...details,
    files: uploaded
  }, fetchImpl);
}
