// Screenshot scenes behind ?shot=room|door|safe|end. Each stages a real mid-game state
// (real inventory, real locks, real timer) so the frame is what playing actually looks like,
// frozen at a fixed elapsed time so the same shot always renders the same picture.
import { give } from './state.js';

function midGame(S) {
  for (const id of ['screwdriver', 'note', 'torch', 'battery', 'winding', 'oil']) give(S, id);
  Object.assign(S.flags, {
    drawerOpen: true, ventOpen: true, torchPowered: true, paintingRead: true,
    plantSearched: true, rugLifted: true, bookRead: true,
  });
  S.moths = ['lamp'];
  S.frozenElapsed = 247; // 04:07 on the clock
  S.startedAt = 1;
}

export function stageShot(name, S) {
  if (name === 'room') {
    midGame(S);
    S.view = 'room';
    S.selected = 'torch';
    S.msg = 'The painting counted in stars. Now the door: padlock, keypad, symbol rings.';
  } else if (name === 'door') {
    midGame(S);
    give(S, 'masterkey');
    S.flags.keypadOpen = false;
    S.code = '41';
    S.rings = [1, 0, 3]; // gear, moon, star — one ring still wrong
    S.selected = 'masterkey';
    S.view = 'door';
    S.msg = 'Keypad: two digits in. The rings read gear, moon, star — one is wrong.';
  } else if (name === 'safe') {
    midGame(S);
    S.flags.dialOiled = true;
    S.dial = 47;
    S.dialEntered = [11];
    S.view = 'safe';
    S.msg = 'Clock-time: 11 locked in, dial resting on 47. Midnight still to come.';
  } else if (name === 'end') {
    midGame(S);
    give(S, 'masterkey');
    Object.assign(S.flags, {
      clockWound: true, dialOiled: true, safeOpen: true, gearInBox: true,
      padlockOpen: true, keypadOpen: true, ringsOpen: true,
    });
    S.moths = ['lamp', 'globe', 'frame'];
    S.hintsUsed = 0;
    S.frozenElapsed = 386; // 06:26
    S.finished = true;
    S.ending = { grade: 'S', score: 1124, title: 'The Golden Dawn ending — every brass moth came home with you.' };
    S.view = 'end';
  } else {
    S.view = 'title';
  }
  return S;
}
