import test from 'node:test';
import assert from 'node:assert/strict';
import { lectures, teachers, specialties, revision } from '../docs/syllabus.js';
import { blank, toggle, stats, normalize, matches, passes, count, encode, decode } from '../docs/progress.js';

test('The syllabus has 35 unique lectures and 5 separate review tasks', () => {
  assert.equal(lectures.length, 35);
  assert.equal(revision.length, 5);
  assert.deepEqual(specialties.map(s => s.teachers.flatMap(t => t.lectures).length), [11, 8, 16]);
  assert.deepEqual(teachers.map(t => t.lectures.length), [11, 4, 4, 3, 3, 6, 4]);
  assert.deepEqual(teachers.map(t => t.name), [
    'د. عباس فاضل', 'د. ضياء العمري', 'د. أحمد لعيبي', 'د. زيدون الهلالي', 'د. باسم', 'د. عامر شريف', 'د. أزهر الأسدي'
  ]);
  const items = [...lectures, ...revision];
  assert.equal(new Set(items.map(([id]) => id)).size, 40);
  for (const [id, ar, en] of items) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.match(ar, /[ء-ي]/);
    assert.match(en, /[A-Za-z]/);
  }
});

test('New state, check, uncheck, lecturer count and save/restore', () => {
  const state = blank();
  assert.deepEqual(stats(state.done), {completed:0, remaining:35, percent:0});
  toggle(state, 'renal-ckd');
  toggle(state, 'renal-drugs');
  const restored = decode(encode(state));
  assert.deepEqual(restored, state);
  assert.deepEqual(teachers.map(t => count(t.lectures, restored.done)), [0,1,1,0,0,0,0]);
  assert.equal(toggle(restored, 'renal-ckd').checked, false);
  assert.deepEqual([...restored.done], ['renal-drugs']);
  assert.equal(stats(restored.done).percent, 3);
});

test('Celebrations cross exact thresholds once. Percent is rounded for display only', () => {
  const state = blank();
  const milestones = [];
  for (const [id] of lectures) {
    const result = toggle(state, id);
    if (result.milestone) milestones.push([state.done.size, result.milestone]);
    if (state.done.size === 12) assert.deepEqual(stats(state.done), {completed:12, remaining:23, percent:34});
  }
  assert.deepEqual(milestones, [[9,25],[18,50],[27,75],[35,100]]);
  assert.deepEqual(stats(state.done), {completed:35, remaining:0, percent:100});
  toggle(state, 'ns-anatomy');
  assert.equal(toggle(decode(encode(state)), 'ns-anatomy').milestone, null);
  assert.equal(blank().celebrated.size, 0);
});

test('Review cannot affect the lecture score or awards', () => {
  const state = blank();
  for (const [id] of revision) assert.equal(toggle(state,id).milestone, null);
  assert.equal(state.revision.size, 5);
  assert.equal(stats(state.done).percent, 0);
  assert.equal(state.celebrated.size, 0);
  assert.deepEqual(decode(encode(state)), state);
});

test('Arabic, English, abbreviations and status filters', () => {
  const search = q => lectures.filter(row => matches(normalize(q).split(' '),normalize(row.slice(1).join(' ')))).map(l => l[0]);
  assert.deepEqual(search('الاقفاريّة'), ['ns-ischemia']);
  assert.deepEqual(search('الصرع 1'), ['ns-epilepsy']);
  assert.deepEqual(search('G6pD'), ['heme-g6pd']);
  assert.deepEqual(search('AKI'), ['renal-aki']);
  assert.deepEqual(search('krt'), ['renal-krt']);
  assert.deepEqual(search('اصابة الكلى الحادة'), ['renal-aki']);
  assert.deepEqual(search('البديل لوظائف الكلى'), ['renal-krt']);
  assert.deepEqual(search('STATUS epilepticus'), ['ns-status']);
  assert.deepEqual(search('الصداع النصفي'), ['ns-migraine']);
  assert.deepEqual(search('non glomerular'), ['renal-other']);
  for (const flag of [true,false]) {
    assert.equal(passes('all',flag), true);
    assert.equal(passes('done',flag), flag);
    assert.equal(passes('todo',flag), !flag);
  }
});

test('Reject malformed, incompatible or extraneous IDs before changing progress', () => {
  const original = JSON.parse(encode(blank()));
  for (const patch of [{app:'other'}, {version:2}, {done:['rev-mock']}, {revision:['ns-anatomy']},
    {done:['ns-status','ns-status']}, {celebrated:[90]}, {done:3}]) {
    assert.throws(() => decode(JSON.stringify({...original,...patch})));
  }
  assert.throws(() => decode('not JSON'));
  assert.throws(() => toggle(blank(),'unlisted'));
});

test('Ahmed’s L3 and L4 are independent and existing progress survives the update', () => {
  const ahmed = teachers.find(t => t.id === 'ahmed');
  assert.deepEqual(ahmed.lectures.map(l => l[0]), ['renal-systemic', 'renal-drugs', 'renal-aki', 'renal-krt']);
  assert.deepEqual(ahmed.lectures.slice(2).map(l => l[2]), ['Acute kidney injury (AKI)', 'Kidney replacement therapy (KRT)']);
  const original = lectures.map(l => l[0]).filter(id => !['renal-aki','renal-krt'].includes(id));
  const previous = { app:'internal-medicine-hub', version:1, done:original, revision:['rev-renal'], celebrated:[25,50,75,100] };
  const state = decode(JSON.stringify(previous));
  assert.deepEqual(stats(state.done), {completed:33, remaining:2, percent:94});
  assert.equal(count(ahmed.lectures, state.done), 2);
  assert.equal(state.revision.has('rev-renal'), true);
  toggle(state, 'renal-aki');
  assert.equal(state.done.has('renal-krt'), false);
  assert.deepEqual(stats(state.done), {completed:34, remaining:1, percent:97});
  toggle(state, 'renal-krt');
  assert.deepEqual(stats(decode(encode(state)).done), {completed:35, remaining:0, percent:100});
  assert.equal(count(ahmed.lectures, state.done), 4);
});
