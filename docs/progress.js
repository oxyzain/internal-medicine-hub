import { lectures, revision } from './syllabus.js';

export const TOTAL = lectures.length;
export const STAGES = [25, 50, 75, 100];
export const PROGRESS_KEY = 'internal-medicine-hub.progress.v1';
export const THEME_KEY = 'internal-medicine-hub.theme.v1';
const ids = new Set(lectures.map(l => l[0]));
const revisionIds = new Set(revision.map(r => r[0]));

export function blank() {
  return { done: new Set(), revision: new Set(), celebrated: new Set() };
}

export function count(items, done) {
  return items.reduce((n, [id]) => n + Number(done.has(id)), 0);
}

export function stats(done) {
  const completed = count(lectures, done);
  return {
    completed,
    remaining: TOTAL - completed,
    percent: Math.round(100 * completed / TOTAL)
  };
}

export function toggle(state, id) {
  const isLecture = ids.has(id);
  const set = isLecture ? state.done : state.revision;
  if (!isLecture && !revisionIds.has(id)) throw new Error('Unknown item');
  const checked = !set.has(id);
  if (checked) set.add(id);
  else set.delete(id);
  // Use exact fractions so rounding the readout cannot award the next badge early.
  let milestone = null;
  if (isLecture && checked) {
    for (const percent of STAGES) {
      if (100 * set.size >= percent * TOTAL && !state.celebrated.has(percent)) {
        state.celebrated.add(percent);
        milestone = percent;
      }
    }
  }
  return { checked, isLecture, milestone };
}

export function encode(state) {
  return JSON.stringify({
    app: 'internal-medicine-hub', version: 1,
    done: [...state.done], revision: [...state.revision], celebrated: [...state.celebrated]
  });
}

export function decode(text) {
  const data = JSON.parse(text);
  function readSet(values, allowed) {
    if (!Array.isArray(values) || values.some(value => !allowed.has(value)) ||
        new Set(values).size !== values.length) throw new Error('Invalid checklist');
    return new Set(values);
  }
  if (data?.app !== 'internal-medicine-hub' || data.version !== 1) throw new Error('Incompatible version');
  const state = {
    done: readSet(data.done, ids),
    revision: readSet(data.revision, revisionIds),
    celebrated: readSet(data.celebrated ?? [], new Set(STAGES))
  };
  for (const p of STAGES) if (100 * state.done.size >= p * TOTAL) state.celebrated.add(p);
  return state;
}

export function normalize(text) {
  return text.normalize('NFKD').toLowerCase()
    .replace(/[\p{M}\u0640\u200c-\u200f]/gu, '')
    .replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632))
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function matches(terms, record) {
  return terms.every(t => record.includes(t));
}

export function passes(status, done) {
  return status === 'all' || (status === 'done' ? done : !done);
}
