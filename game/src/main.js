// The Clockmaker's Vault — entry point: input, puzzle logic, rendering loop.
// One room, three locks on the door, a dial safe, and a clue chain that runs
// desk -> vent -> painting -> keypad, clock -> safe -> music box -> padlock, book -> rings.
import { W, H } from './art.js';
import { ITEMS, KEYPAD_CODE, SAFE_COMBO, CLUES, currentObjective } from './puzzles.js';
import { freshState, has, give, take, locksOpen, missingLocks, ringsCorrect, rateEscape, elapsedSeconds, save, load, clearSave } from './state.js';
import { drawRoom, ROOM_HOTSPOTS } from './room.js';
import { drawCloseup, CLOSEUP_HOTSPOTS, KEYPAD_KEYS } from './closeups.js';
import { drawTopBar, drawInventory, drawMessage, drawFlash, drawTitle, drawEnding, slotRect, HINT_BTN, MUTE_BTN, SLOT } from './hud.js';
import { stageShot } from './shots.js';
import { sfx, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let S = freshState();
if (shotName) {
  stageShot(shotName, S);
} else {
  const saved = load();
  if (saved) S = saved;
  S.view = 'title';
}
setMuted(S.muted);

let mouse = { x: -99, y: -99 };
let viewScale = 1;
let viewOffset = { x: 0, y: 0 };

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  viewScale = Math.min(canvas.width / W, canvas.height / H);
  viewOffset = { x: (canvas.width - W * viewScale) / 2, y: (canvas.height - H * viewScale) / 2 };
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - viewOffset.x) / viewScale, y: (py - viewOffset.y) / viewScale };
}

function say(msg) {
  S.msg = msg;
  statusEl.textContent = msg;
}

function flash(text) {
  S.flash = { text, until: performance.now() + 2600 };
}

function startClock() {
  if (S.startedAt === null && !shotName) S.startedAt = performance.now();
}

function pickup(id, msg) {
  give(S, id);
  sfx.pickup();
  say(msg || `Taken: ${ITEMS[id].name}.`);
  flash(`✦ ${ITEMS[id].name}`);
}

function collectMoth(id, where) {
  if (S.moths.includes(id)) return false;
  S.moths.push(id);
  sfx.moth();
  say(`A brass moth! (${S.moths.length}/3) It was hiding ${where}.`);
  flash(`🦋 Brass moth ${S.moths.length}/3`.replace('🦋', '✦'));
  return true;
}

function denied(msg) {
  sfx.denied();
  S.shake = 14;
  say(msg);
}

function unlockLock(name) {
  sfx.unlock();
  flash(`🔓 ${name} OPEN — ${locksOpen(S)}/3 locks`.replace('🔓', '✦'));
  say(`${name} open. ${3 - locksOpen(S)} lock${3 - locksOpen(S) === 1 ? '' : 's'} to go.`);
}

function escape() {
  const seconds = elapsedSeconds(S, performance.now());
  S.frozenElapsed = seconds;
  S.finished = true;
  S.ending = rateEscape(S, seconds);
  S.view = 'end';
  sfx.fanfare();
  clearSave();
  say('Escaped! Dawn, fresh air, and a vault that will never tell.');
}

function restart() {
  clearSave();
  S = freshState();
  S.view = 'title';
  say('Midnight again. Three locks bar the door.');
}

function takeHint() {
  if (S.finished || S.view === 'title') return;
  const objective = currentObjective(S);
  const step = S.hintStep[objective.id] || 0;
  const hint = objective.hints[Math.min(step, objective.hints.length - 1)];
  S.hintStep[objective.id] = step + 1;
  S.hintsUsed += 1;
  S.penalty += 30;
  sfx.click();
  say(`Hint (+30s): ${hint}`);
}

// ---- hotspot resolution -------------------------------------------------

function activeHotspots() {
  if (S.view === 'title' || S.view === 'end') return [];
  const spots = [];
  if (S.view === 'room') spots.push(...ROOM_HOTSPOTS);
  else if (CLOSEUP_HOTSPOTS[S.view]) {
    spots.push(...CLOSEUP_HOTSPOTS[S.view]);
    if (S.view === 'door') spots.push(...KEYPAD_KEYS.map((k) => ({ ...k, label: `Key ${k.label}` })));
  }
  for (let i = 0; i < S.items.length; i++) {
    spots.push({ id: `slot${i}`, ...slotRect(i), label: ITEMS[S.items[i]].name });
  }
  spots.push(HINT_BTN, MUTE_BTN);
  return spots;
}

function hotspotAt(x, y) {
  // Later entries win: inventory and buttons sit above the scene.
  const spots = activeHotspots();
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

// ---- puzzle actions -----------------------------------------------------

function roomAction(id) {
  const views = { books: 'books', painting: 'painting', clock: 'clock', desk: 'desk', safe: 'safe', door: 'door', music: 'music' };
  if (views[id]) { S.view = views[id]; sfx.click(); return; }
  if (id === 'vent') {
    if (S.flags.ventOpen) { say('The vent is empty now. It served its purpose.'); return; }
    if (!has(S, 'screwdriver')) { say('A wall vent, four flat-head screws. If only you had a screwdriver…'); return; }
    S.flags.ventOpen = true;
    sfx.screw();
    pickup('battery', 'Four screws, one vent cover, and a fat battery hiding in the duct.');
    return;
  }
  if (id === 'lamp') {
    if (collectMoth('lamp', 'by the warm lamp')) return;
    S.flags.lampOn = !S.flags.lampOn;
    sfx.click();
    say(S.flags.lampOn ? 'Lamp on. The room exhales.' : 'Lamp off. The painting’s moon takes over.');
    return;
  }
  if (id === 'plant') {
    if (S.flags.plantSearched) { say('Fern, soil, and no more secrets.'); return; }
    S.flags.plantSearched = true;
    pickup('winding', 'Buried in the fern soil: a butterfly winding key.');
    return;
  }
  if (id === 'rug') {
    if (!S.flags.rugLifted) {
      S.flags.rugLifted = true;
      sfx.drawer();
      say(`Chalk under the rug: ${CLUES.rug}`);
    } else say(CLUES.rug);
  }
}

function deskAction(id) {
  if (id === 'globe') {
    if (collectMoth('globe', 'on the brass globe')) return;
    say('The globe spins. Every continent, no exit. Typical.');
  } else if (id === 'papers') {
    say('Gear studies, annotated: “nine teeth sing, eight teeth sulk.”');
  } else if (id === 'torchItem') {
    if (!has(S, 'torch')) pickup('torch', 'Taken: UV torch. Dead, of course. It needs a battery.');
    else say(S.flags.torchPowered ? 'The torch hums violet in your hand.' : 'The torch is dead. Battery first.');
  } else if (id === 'drawer') {
    if (!S.flags.drawerOpen) {
      S.flags.drawerOpen = true;
      sfx.drawer();
      give(S, 'screwdriver');
      give(S, 'note');
      sfx.pickup();
      flash('✦ Screwdriver + Torn note');
      say(`Drawer: a screwdriver and a torn note. ${CLUES.note}`);
    } else if (!has(S, 'screwdriver') || !has(S, 'note')) {
      give(S, 'screwdriver'); give(S, 'note');
      say('You take the screwdriver and the note.');
    } else say('Empty but for pencil shavings and ambition.');
  }
}

function paintingAction(id) {
  if (id === 'frameMoth') {
    if (!collectMoth('frame', 'on the painting’s gilt frame')) say('Just gilt and dust now.');
    return;
  }
  if (S.selected === 'torch' && S.flags.torchPowered) {
    if (!S.flags.paintingRead) {
      S.flags.paintingRead = true;
      sfx.unlock();
      flash('✦ The stars spell a code');
    }
    say('Ultraviolet: arrows join the quadrants. Counted stars glow: 4 – 1 – 7 – 9.');
  } else if (has(S, 'torch') && S.flags.torchPowered) {
    S.selected = 'torch';
    say('Torch selected. Click the painting to shine it.');
  } else if (has(S, 'torch')) {
    say('You raise the dead torch. Nothing. Battery first — check the vent.');
  } else {
    say(`${CLUES.painting} The desk holds a UV torch…`);
  }
}

function clockAction(id) {
  if (id === 'clockFace') {
    say(S.flags.clockWound ? '12:00. It chimed, and the base compartment clicked.' : CLUES.clock);
  } else if (id === 'windClock') {
    if (S.flags.clockWound) { say('Already wound. It ticks like a heartbeat.'); return; }
    if (!has(S, 'winding')) { say('A winding hole, square and patient. The key is somewhere green…'); return; }
    S.flags.clockWound = true;
    sfx.chime();
    flash('✦ Midnight strikes!');
    say('You wind. The pendulum swings, the hands crawl to 12:00 — chime! A compartment clicks open in the base.');
  } else if (id === 'compartment') {
    if (!S.flags.clockWound) { say('A seam in the base. Whatever opens it, time is involved.'); return; }
    if (!has(S, 'fragA') && !has(S, 'masterkey')) {
      pickup('fragA', 'In the compartment: half a master key — the bow. The break is fresh; its other half is near.');
    } else say('The compartment is empty.');
  }
}

function booksAction(id) {
  if (id === 'horology') {
    S.flags.bookRead = true;
    sfx.click();
    say(`“Horology & Locks”, page one: ${CLUES.book}`);
  } else if (id === 'hollowBook') {
    if (!has(S, 'oil')) pickup('oil', '“Tick Tock” is hollow. Inside: a can of clock oil. Rust hates it.');
    else say('The hollow book has given up its secret.');
  } else {
    say('Treatises on escapements, mainsprings and other people’s locks.');
  }
}

function turnDial(delta) {
  if (S.flags.safeOpen) return;
  if (!S.flags.dialOiled) {
    if (S.selected === 'oil' || has(S, 'oil')) {
      S.flags.dialOiled = true;
      sfx.oilCan();
      say('Oil in the dial’s teeth. It turns now, smooth as a minute hand. (The can is empty; you keep it for luck.)');
      take(S, 'oil');
      return;
    }
    denied('The dial is rusted solid. It needs oil — books keep more than words.');
    return;
  }
  S.dial = (S.dial + delta + 60) % 60;
  sfx.dialTick();
}

function safeAction(id, x) {
  if (S.flags.safeOpen) {
    if (!has(S, 'gear') && !S.flags.gearInBox) {
      pickup('gear', 'Taken: the brass gear. Nine teeth. A music box is humming somewhere.');
    } else say('The safe is empty, smelling of oil and secrets.');
    return;
  }
  if (id === 'dialMinus') turnDial(-1);
  else if (id === 'dialPlus') turnDial(1);
  else if (id === 'dial') turnDial(x < 640 ? -1 : 1);
  else if (id === 'dialEnter') {
    if (!S.flags.dialOiled) { denied('The dial will not even turn. Oil first.'); return; }
    if (S.dialEntered.length >= 3) { say('Three numbers locked in. Pull the handle.'); return; }
    S.dialEntered.push(S.dial);
    sfx.clunk();
    say(`Locked in: ${S.dialEntered.map((n) => String(n).padStart(2, '0')).join(' – ')}${S.dialEntered.length < 3 ? ' …' : '. Pull the handle.'}`);
  } else if (id === 'safeHandle') {
    if (S.dialEntered.length < 3) { denied('The handle barely moves. Three numbers first: hour, minute, midnight.'); return; }
    if (S.dialEntered.every((n, i) => n === SAFE_COMBO[i])) {
      S.flags.safeOpen = true;
      sfx.unlock();
      flash('✦ DIAL SAFE OPEN');
      say('11 – 47 – 00. The bolts slide back. Inside: a brass gear.');
    } else {
      S.dialEntered = [];
      denied('Clunk. Wrong. The dial resets — clock-time: stopped hour, stopped minute, midnight.');
    }
  }
}

function doorAction(id) {
  if (id === 'padlock') {
    if (S.flags.padlockOpen) { say('The padlock hangs open, defeated and gleaming.'); return; }
    if (has(S, 'masterkey')) {
      S.flags.padlockOpen = true;
      unlockLock('PADLOCK');
    } else if (has(S, 'fragA') || has(S, 'fragB')) {
      say('Half a key will not turn it. Join the halves in your inventory.');
    } else say('A brass padlock, smug as a cat. It wants a master key.');
    return;
  }
  if (id.startsWith('key')) {
    if (S.flags.keypadOpen) { say('The keypad glows green. One lock down.'); return; }
    const key = KEYPAD_KEYS.find((k) => k.id === id);
    if (!key) return;
    if (key.label === 'C') { S.code = ''; sfx.click(); say('Keypad cleared.'); return; }
    if (key.label === 'DEL') { S.code = S.code.slice(0, -1); sfx.click(); return; }
    if (S.code.length >= 4) return;
    S.code += key.label;
    sfx.beep(Number(key.label));
    if (S.code.length === 4) {
      if (S.code === KEYPAD_CODE) {
        S.flags.keypadOpen = true;
        unlockLock('KEYPAD');
      } else {
        S.code = '';
        denied('Buzz. Wrong code. The stars counted otherwise — 4 quadrants, in arrow order.');
      }
    } else say(`Keypad: ${S.code.padEnd(4, '·')}`);
    return;
  }
  if (id.startsWith('ring')) {
    if (S.flags.ringsOpen) { say('The rings rest at gear, moon, key. Correct and calm.'); return; }
    const i = Number(id.slice(4));
    S.rings[i] = (S.rings[i] + 1) % 5;
    sfx.ringTurn();
    if (ringsCorrect(S)) {
      S.flags.ringsOpen = true;
      unlockLock('SYMBOL RINGS');
    } else {
      say('The ring clicks to a new symbol. “First what turns, then what watches, last what frees.”');
    }
    return;
  }
  if (id === 'handle') {
    if (locksOpen(S) === 3) escape();
    else {
      const missing = missingLocks(S).join(', ');
      denied(`The handle will not budge. Still locked: ${missing}.`);
    }
  }
}

function musicAction(id) {
  if (id === 'dancer') {
    say(S.flags.gearInBox ? 'She dances to a tune only she can hear.' : 'A dancer under glass, frozen mid-turn. Her box is missing a gear.');
  } else if (id === 'gearSlot') {
    if (S.flags.gearInBox) { say('The gear turns, nine teeth singing.'); return; }
    if (!has(S, 'gear')) { say('An empty slot, nine-tooth shaped. The dial safe guards such things.'); return; }
    take(S, 'gear');
    S.flags.gearInBox = true;
    sfx.clunk();
    say('The gear clicks home. Now wind the box.');
  } else if (id === 'windMusic') {
    if (!S.flags.gearInBox) { denied('You wind; nothing catches. The box needs its gear first.'); return; }
    if (has(S, 'fragB') || has(S, 'masterkey')) { say('The tune plays again, just for pleasure now.'); sfx.musicBox(); return; }
    if (!has(S, 'winding')) { say('The stem is square. The winding key fits it — where did you leave it?'); return; }
    sfx.musicBox();
    pickup('fragB', 'The dancer spins, the tune resolves — and a drawer pops: half a master key, the bit!');
  }
}

function inventoryAction(index) {
  const id = S.items[index];
  if (!id) return;
  if (S.selected && S.selected !== id) {
    const pair = [S.selected, id].sort().join('+');
    if (pair === 'fragA+fragB') {
      take(S, 'fragA'); take(S, 'fragB');
      give(S, 'masterkey');
      S.selected = 'masterkey';
      sfx.unlock();
      flash('✦ MASTER KEY');
      say('The halves click into one master key. The padlock should be afraid.');
      return;
    }
    if (pair === 'battery+torch') {
      take(S, 'battery');
      S.flags.torchPowered = true;
      S.selected = 'torch';
      sfx.unlock();
      flash('✦ UV TORCH POWERED');
      say('Battery in. The torch hums violet. Shine it on the painting.');
      return;
    }
  }
  if (S.selected === id) {
    say(ITEMS[id].blurb);
  } else {
    S.selected = id;
    sfx.click();
    say(`${ITEMS[id].name} selected. ${ITEMS[id].blurb}`);
  }
}

function handleClick(x, y) {
  startClock();
  if (S.view === 'title') {
    S.view = 'room';
    S.startedAt = performance.now();
    sfx.click();
    say('Midnight. Three locks bar the door: padlock, keypad, symbol rings. Search the room.');
    return;
  }
  if (S.view === 'end') { restart(); return; }
  const spot = hotspotAt(x, y);
  if (!spot) return;
  const id = spot.id;
  if (id === 'hint') { takeHint(); }
  else if (id === 'mute') {
    S.muted = !S.muted;
    setMuted(S.muted);
    say(S.muted ? 'Sound off. The vault holds its breath.' : 'Sound on.');
  } else if (id.startsWith('slot')) inventoryAction(Number(id.slice(4)));
  else if (id === 'back') { S.view = 'room'; sfx.click(); }
  else if (S.view === 'room') roomAction(id);
  else if (S.view === 'desk') deskAction(id);
  else if (S.view === 'painting') paintingAction(id);
  else if (S.view === 'clock') clockAction(id);
  else if (S.view === 'books') booksAction(id);
  else if (S.view === 'safe') safeAction(id, x);
  else if (S.view === 'door') doorAction(id);
  else if (S.view === 'music') musicAction(id);
  if (!shotName && !S.finished) save(S);
}

canvas.addEventListener('pointermove', (event) => { mouse = toGame(event); });
canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  mouse = p;
  handleClick(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (S.view === 'title' && (key === 'enter' || key === ' ')) { handleClick(640, 540); return; }
  if (key === 'escape' && S.view !== 'room' && S.view !== 'title' && S.view !== 'end') { S.view = 'room'; sfx.click(); return; }
  if (key === 'h') { takeHint(); return; }
  if (key === 'm') { S.muted = !S.muted; setMuted(S.muted); return; }
  if (key === 'r') { restart(); return; }
  if (/^[1-9]$/.test(key)) { inventoryAction(Number(key) - 1); return; }
  if (S.view === 'door' && /^[0-9]$/.test(key)) {
    const keySpot = KEYPAD_KEYS.find((k) => k.label === key);
    if (keySpot) doorAction(keySpot.id);
    return;
  }
  if (S.view === 'door' && key === 'backspace') { doorAction('key11'); return; }
  if (S.view === 'safe' && key === 'arrowleft') { turnDial(-1); return; }
  if (S.view === 'safe' && key === 'arrowright') { turnDial(1); return; }
  if (S.view === 'safe' && key === 'enter') { safeAction('dialEnter', 640); return; }
});

function render(now) {
  const t = shotName ? 12.34 : now / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05080e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let shakeX = 0;
  if (S.shake > 0) {
    shakeX = Math.sin(S.shake * 2.4) * S.shake * 0.55;
    S.shake -= 1;
  }
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOffset.x + shakeX * viewScale, viewOffset.y);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  if (S.view === 'title') {
    drawTitle(ctx, S, t);
  } else if (S.view === 'end') {
    drawEnding(ctx, S, t);
  } else {
    const hoverSpot = hotspotAt(mouse.x, mouse.y);
    const hoverId = hoverSpot ? hoverSpot.id : null;
    S.hover = hoverId;
    if (S.view === 'room') drawRoom(ctx, S, t, hoverId);
    else drawCloseup(ctx, S, t, hoverId);
    drawTopBar(ctx, S, shotName ? 0 : now);
    drawInventory(ctx, S, hoverId);
    drawMessage(ctx, S, hoverSpot && !hoverSpot.id.startsWith('slot') ? hoverSpot.label : null);
    drawFlash(ctx, S, now);
  }
  ctx.restore();
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
