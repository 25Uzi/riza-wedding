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

test('the private memory collection is the final section and the public call link is removed', () => {
  assert.match(source, /id="memories"/);
  assert.match(source, /Private by default/);
  assert.ok(source.indexOf('id="memories"') > source.indexOf('class="closing reveal"'));
  assert.ok(source.indexOf('id="memories"') < source.indexOf('<footer>'));
  assert.doesNotMatch(source, /class="rsvp-phone"/);
  assert.doesNotMatch(source, />Call \$\{RSVP_DISPLAY\}</);
});
