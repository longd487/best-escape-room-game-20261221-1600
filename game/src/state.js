// Game state for The Clockmaker's Vault: inventory, flags, locks, timer, hints and saving.
import { RING_SYMBOLS, RING_TARGET } from './puzzles.js';

const SAVE_KEY = 'clockmakers-vault-v1';

export function freshState() {
  return {
    view: 'room',            // room | desk | painting | clock | books | safe | door | music | title | end
    items: [],
    selected: null,
    flags: {
      drawerOpen: false, ventOpen: false, torchPowered: false, paintingRead: false,
      clockWound: false, dialOiled: false, safeOpen: false, gearInBox: false,
      keypadOpen: false, ringsOpen: false, padlockOpen: false,
      rugLifted: false, plantSearched: false, lampOn: true, bookRead: false,
    },
    moths: [],               // hidden brass moths found: 'lamp' | 'globe' | 'frame'
    code: '',                // keypad digits typed so far
    dial: 0,                 // safe dial position 0..59
    dialEntered: [],         // combination numbers locked in
    rings: [0, 3, 4],        // symbol indices: moon, star, eye (target gear, moon, key)
    msg: 'Midnight. Three locks bar the door. Search the room.',
    msgAt: 0,
    hintStep: {},            // objective id -> hints taken
    hintsUsed: 0,
    penalty: 0,              // seconds added by hints
    startedAt: null,         // performance.now() at first move
    frozenElapsed: null,     // set for screenshot scenes and the ending
    finished: false,
    ending: null,
    muted: false,
    hover: null,
    shake: 0,                // screen-shake frames left after a wrong code
    flash: null,             // {text, until} centre-screen announcement
  };
}

export function has(S, id) { return S.items.includes(id); }

export function give(S, id) {
  if (!S.items.includes(id)) S.items.push(id);
}

export function take(S, id) {
  S.items = S.items.filter((i) => i !== id);
  if (S.selected === id) S.selected = null;
}

export function locksOpen(S) {
  return (S.flags.padlockOpen ? 1 : 0) + (S.flags.keypadOpen ? 1 : 0) + (S.flags.ringsOpen ? 1 : 0);
}

export function missingLocks(S) {
  return [
    S.flags.padlockOpen ? null : 'padlock',
    S.flags.keypadOpen ? null : 'keypad',
    S.flags.ringsOpen ? null : 'symbol rings',
  ].filter(Boolean);
}

export function ringsCorrect(S) {
  return S.rings.every((idx, i) => RING_SYMBOLS[idx] === RING_TARGET[i]);
}

export function elapsedSeconds(S, now) {
  if (S.frozenElapsed !== null) return S.frozenElapsed;
  if (S.startedAt === null) return 0;
  return Math.floor((now - S.startedAt) / 1000) + S.penalty;
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Rating rewards speed, few hints and the three hidden moths.
export function rateEscape(S, seconds) {
  let score = 1000 - seconds - S.hintsUsed * 40 + S.moths.length * 120;
  if (S.hintsUsed === 0) score += 150;
  const grade = score >= 950 ? 'S' : score >= 750 ? 'A' : score >= 520 ? 'B' : score >= 300 ? 'C' : 'D';
  const title = S.moths.length === 3
    ? 'The Golden Dawn ending — every brass moth came home with you.'
    : S.hintsUsed === 0
      ? 'The Silent Hour ending — no hints, no witnesses.'
      : 'Out before dawn, with the vault none the wiser.';
  return { score: Math.max(0, score), grade, title };
}

export function save(S) {
  try {
    const copy = { ...S, hover: null, shake: 0, flash: null, startedAt: null, frozenElapsed: null };
    copy.savedElapsed = elapsedSeconds(S, performance.now());
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch { /* private mode: play on without a save */ }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const S = Object.assign(freshState(), JSON.parse(raw));
    if (S.finished) return null;
    S.startedAt = performance.now() - (S.savedElapsed || 0) * 1000;
    S.penalty = 0;
    return S;
  } catch { return null; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to clear */ }
}
