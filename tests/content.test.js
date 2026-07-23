import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');

test('every invitation includes the Bismillah and source-verified wedding verse', () => {
  assert.match(source, /بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ/);
  assert.match(source, /وَمِنْ ءَايَـٰتِهِۦٓ أَنْ خَلَقَ لَكُم/);
  assert.match(source, /And one of His signs is that He created for you spouses/);
  assert.match(source, /Surah Ar-Rum · 30:21/);
});

test('the countdown closes the invitation after the family sign-off', () => {
  assert.doesNotMatch(source, /id="memories"|memory-form|Share a memory/);
  assert.ok(source.indexOf('class="countdown reveal"') > source.indexOf('closing__signature'));
  assert.ok(source.indexOf('class="countdown reveal"') < source.indexOf('<footer>'));
  assert.doesNotMatch(source, /class="rsvp-phone"/);
  assert.doesNotMatch(source, />Call \$\{RSVP_DISPLAY\}</);
});
