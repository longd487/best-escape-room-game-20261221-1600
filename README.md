[![make.fun entry](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/longd487/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/longd487/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# The Clockmaker's Vault

An escape room in a single frame. At midnight the clockmaker locked his vault
from the outside — with you in it. Three locks bar the door: a brass padlock,
a keypad, and three symbol rings. A fourth lock, a rusted dial safe, guards
the gear the music box is missing.

Everything you need is already in the room, hiding in plain sight: the star
painting counts out the keypad code under ultraviolet light, the grandfather
clock stopped at 11:47 and the safe keeps clock-time, and a horology book
knows the order of the rings — first what turns, then what watches, last what
frees. Chain the clues, join the two halves of the master key, and escape
before dawn. Three brass moths are hiding in the room; find them all for the
Golden Dawn ending.

## Play

Static files, no build step, no network: serve `game/` with any static HTTP
server (or run `node serve.ts`) and open it in desktop Chrome.

- Mouse: search the room, open close-ups, select and combine inventory items
- Keys `1`–`9`: select an inventory item
- `H`: tiered hint (each hint adds 30 seconds to your time)
- `Esc`: back to the room · `M`: mute · `R`: restart
- Keypad digits and safe-dial arrow keys work from the keyboard too

Your escape is timed and rated (S/A/B/C/D) on speed, hints taken and moths
found. Progress saves locally; sound is synthesised with WebAudio — there are
no image, font or audio files, everything is painted on canvas at runtime.

## Layout

- `game/index.html` + `game/src/*.js` — the game (art, puzzles, state, room,
  close-ups, HUD, audio, screenshot scenes, entry point)
- `screenshots/` — four real renders: the room, the three-lock door, the dial
  safe, and the dawn escape
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for `game/`

## Screenshots

1. `1-room.jpg` — the whole room in one frame: bookshelf, star painting,
   grandfather clock, desk, dial safe, music box and the three-lock door,
   inventory along the bottom.
2. `2-door.jpg` — the door close-up: brass padlock, keypad mid-code, and the
   three symbol rings (gear, moon, star — one still wrong).
3. `3-safe.jpg` — the dial safe: combination slots, the great 0–59 dial
   resting on 47, hour 11 already locked in.
4. `4-escape.jpg` — dawn through the open door, S rating, all three moths.

Built for the make.fun escape-room bounty:
https://make.fun/bounty/best-escape-room-game-20261221-1600
