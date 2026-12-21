// The puzzle chain of The Clockmaker's Vault: items, codes, clues, objectives and tiered hints.
// Three locks bar the door (padlock, keypad, symbol rings) and a fourth, the dial safe,
// guards the gear. Every code is readable somewhere in the room before it is needed.

export const KEYPAD_CODE = '4179';        // stars per quadrant of the painting, read in UV order
export const SAFE_COMBO = [11, 47, 0];    // the stopped hour, the stopped minute, midnight
export const RING_TARGET = ['gear', 'moon', 'key'];
export const RING_SYMBOLS = ['moon', 'gear', 'key', 'star', 'eye'];

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', blurb: 'A flat-head screwdriver. Four screws somewhere are nervous.' },
  note:        { name: 'Torn note', blurb: '“The safe keeps clock-time: the stopped hour, the stopped minute, and midnight.”' },
  torch:       { name: 'UV torch', blurb: 'An ultraviolet torch. It needs a battery before it tells secrets.' },
  battery:     { name: 'Battery', blurb: 'A fat cell, still warm. Something in your pocket is thirsty.' },
  winding:     { name: 'Winding key', blurb: 'A butterfly winding key, smelling of fern soil.' },
  oil:         { name: 'Oil can', blurb: 'Clock oil, thin as water. Rust hates it.' },
  gear:        { name: 'Brass gear', blurb: 'Nine teeth, one missing friend. A music box is humming somewhere.' },
  fragA:       { name: 'Key bow', blurb: 'Half of a master key: the bow and half the shaft. The break is fresh.' },
  fragB:       { name: 'Key bit', blurb: 'Half of a master key: the bit that actually turns. It wants its other half.' },
  masterkey:   { name: 'Master key', blurb: 'Two halves clicked into one key. The padlock should be afraid.' },
};

// Ordered objectives. `done(S)` reads the live state; hints go from a nudge to the answer,
// and each hint taken adds 30 seconds to the clock.
export const OBJECTIVES = [
  { id: 'search', label: 'Search the room',
    done: (S) => S.items.includes('screwdriver'),
    hints: ['Start with the furniture that opens. The desk has a drawer.',
            'Click the desk, then its drawer. Take everything.',
            'Desk drawer: screwdriver and a torn note. The torch on the desk is yours too.'] },
  { id: 'battery', label: 'Find power for the UV torch',
    done: (S) => S.flags.torchPowered,
    hints: ['The torch is dead. Batteries hide where air moves.',
            'The wall vent is held by four screws. You own a screwdriver.',
            'Select the screwdriver, click the vent, take the battery, then use it on the torch.'] },
  { id: 'painting', label: 'Read the painting in ultraviolet',
    done: (S) => S.flags.paintingRead,
    hints: ['The painting is hiding something in plain sight.',
            'Shine the powered UV torch on the star painting.',
            'Select the UV torch and open the painting: count the stars in each quadrant, in arrow order.'] },
  { id: 'keypad', label: 'Open the keypad lock',
    done: (S) => S.flags.keypadOpen,
    hints: ['One of the three door locks wants four digits.',
            'The painting gave you four numbers. The door keypad wants them.',
            `Enter ${KEYPAD_CODE} on the door keypad.`] },
  { id: 'wind', label: 'Wind the grandfather clock',
    done: (S) => S.flags.clockWound,
    hints: ['The clock stopped at 11:47. It is waiting for its key.',
            'Something metallic is buried in the fern pot.',
            'Take the winding key from the plant, open the clock, and wind it.'] },
  { id: 'oil', label: 'Loosen the rusted safe dial',
    done: (S) => S.flags.dialOiled,
    hints: ['The safe dial is rusted stiff. Books keep more than words.',
            'One book on the shelf is hollow. Look inside it.',
            'Take the oil can from the hollow book and use it on the safe dial.'] },
  { id: 'safe', label: 'Open the dial safe',
    done: (S) => S.flags.safeOpen,
    hints: ['The torn note explains the safe combination.',
            'Clock-time: the stopped hour, the stopped minute, and midnight.',
            `Turn the dial to ${SAFE_COMBO.join(' – ')} and pull the handle.`] },
  { id: 'music', label: 'Make the music box sing',
    done: (S) => S.items.includes('fragB') || S.items.includes('masterkey'),
    hints: ['The safe held a gear. Gears belong in singing boxes.',
            'Put the gear in the music box on the side table, then wind it.',
            'Gear into the music box, winding key to wind it: the tune pops a drawer.'] },
  { id: 'key', label: 'Join the two key halves',
    done: (S) => S.items.includes('masterkey'),
    hints: ['You hold two halves of one key.',
            'Select one half and click the other in your inventory.',
            'Click the key bow, then click the key bit: master key.'] },
  { id: 'padlock', label: 'Open the padlock',
    done: (S) => S.flags.padlockOpen,
    hints: ['The oldest lock wants the newest key.',
            'Select the master key and click the padlock on the door.',
            'Master key on the brass padlock. Two locks down, one to go.'] },
  { id: 'rings', label: 'Set the symbol rings',
    done: (S) => S.flags.ringsOpen,
    hints: ['Three rings, three symbols. A book knows the order.',
            'The horology book: first what turns, then what watches, last what frees.',
            `Set the rings to ${RING_TARGET.join(', ')}.`] },
  { id: 'escape', label: 'Escape before dawn',
    done: (S) => S.finished,
    hints: ['All three locks are open. The handle is yours.',
            'Click the door handle.',
            'Click the door. Run.'] },
];

export function currentObjective(S) {
  return OBJECTIVES.find((o) => !o.done(S)) || OBJECTIVES[OBJECTIVES.length - 1];
}

export const INTRO = [
  'Midnight. The clockmaker locked his vault from the outside — with you in it.',
  'Three locks bar the door: a padlock, a keypad, and three symbol rings.',
  'Everything you need is already in this room, hiding in plain sight.',
];

// The three hidden brass moths: optional, but they decide the ending.
export const MOTHS = {
  lamp: 'by the warm desk lamp',
  globe: 'on the brass globe',
  frame: 'on the painting’s gilt frame',
};

export const CLUES = {
  note: '“The safe keeps clock-time: the stopped hour, the stopped minute, and midnight. — E.V.”',
  book: '“First the gear that turns, then the moon that watches, last the key that frees.”',
  painting: 'Four quadrants of stars. Someone counted them very carefully.',
  paintingUV: 'Under ultraviolet, arrows join the quadrants and digits glow beneath the stars.',
  clock: 'The hands stopped at 11:47, thirteen minutes before the chime that never came.',
  rug: 'Under the rug, chalk: “Count what the room shows you. Trust no single lock.”',
};
