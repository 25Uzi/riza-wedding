import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_MEMORY_FILES,
  normalizeMemoryDetails,
  validateMemoryFiles
} from '../src/memory-store.js';

const photo = { name: 'family.jpg', type: 'image/jpeg', size: 2 * 1024 * 1024 };
const video = { name: 'dance.mov', type: 'video/quicktime', size: 40 * 1024 * 1024 };

test('memory details remain private by default and require sharing consent', () => {
  const details = normalizeMemoryDetails({
    event: 'nikkah',
    name: 'The Rahman Family',
    message: 'May Allah bless your marriage.',
    consent: 'on'
  }, '/nikkah/#memories');

  assert.deepEqual(details, {
    event_id: 'nikkah',
    guest_name: 'The Rahman Family',
    message: 'May Allah bless your marriage.',
    gallery_permission: false,
    social_permission: false,
    consent_confirmed: true,
    source_route: '/nikkah/#memories',
    website: ''
  });
  assert.throws(() => normalizeMemoryDetails({ event: 'nikkah' }), /permission/);
});

test('gallery and social permission are explicit opt-ins', () => {
  const details = normalizeMemoryDetails({
    event: 'reception', consent: 'on', gallery: 'on', social: 'on'
  });
  assert.equal(details.gallery_permission, true);
  assert.equal(details.social_permission, true);
});

test('memory uploads accept approved mobile formats and enforce conservative limits', () => {
  assert.deepEqual(validateMemoryFiles([photo, video]), [photo, video]);
  assert.throws(
    () => validateMemoryFiles([{ name: 'archive.zip', type: 'application/zip', size: 1000 }]),
    /not a supported/
  );
  assert.throws(
    () => validateMemoryFiles(Array.from({ length: MAX_MEMORY_FILES + 1 }, () => photo)),
    /no more than/
  );
  assert.throws(
    () => validateMemoryFiles([{ ...photo, size: 26 * 1024 * 1024 }]),
    /smaller than 25 MB/
  );
});
