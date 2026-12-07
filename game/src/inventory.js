// Inventory: what Tam carries, what each thing is called on the strip, and
// the examine line for every object. The strip always shows at least the
// striker, the notebook and the oil can, and Sella's stamped fare chit
// joins it the moment her ledger grants the oil.

const ITEM_DEFS = [
  { id: 'striker', short: 'STRIKER', noun: 'flint striker' },
  { id: 'notebook', short: 'NOTEBOOK', noun: "keeper's notebook" },
  { id: 'oilcan', short: 'OIL CAN', noun: 'oil can' },
  { id: 'pipe', short: 'PIPE', noun: "Brann's pipe" },
  { id: 'crank', short: 'CRANK', noun: 'winch crank' },
  { id: 'fish', short: 'FISH', noun: 'dried fish' },
  { id: 'chit', short: 'CHIT', noun: 'fare chit' },
];

export function itemDef(id) {
  return ITEM_DEFS.find((i) => i.id === id) ?? null;
}

export function holdsItem(world, id) {
  if (id === 'striker' || id === 'notebook' || id === 'oilcan') return true;
  if (id === 'pipe') return world.flags.pipeHeld;
  if (id === 'crank') return world.flags.crankHeld;
  if (id === 'fish') return world.flags.fishHeld;
  if (id === 'chit') return world.flags.chitHeld;
  return false;
}

export function inventoryItems(world) {
  const items = [];
  for (const def of ITEM_DEFS) {
    if (!holdsItem(world, def.id)) continue;
    let label = def.noun;
    if (def.id === 'oilcan') label = world.flags.oilFull ? 'oil can (full)' : 'oil can (empty)';
    items.push({ id: def.id, short: def.short, noun: def.noun, label });
  }
  return items;
}

export function examineItem(world, id) {
  switch (id) {
    case 'striker':
      return 'Flint striker. Sparks on the first try, most nights.';
    case 'notebook':
      return "Keeper's notebook. The lamp rules, and tonight's checklist.";
    case 'oilcan':
      return world.flags.oilFull
        ? 'Oil can, full and heavy. Lamp oil, the good kind.'
        : 'Oil can, empty. Sella keeps spare oil for lamp folk who ask honest.';
    case 'pipe':
      return "Brann's pipe, still warm from the awning sun. He will want this back.";
    case 'crank':
      return 'Winch crank, iron and honest. It fits the lamp-room winch.';
    case 'fish':
      return 'One dried fish from the ferry-cat basket. Miso has opinions about this.';
    case 'chit':
      return 'Fare chit, stamped by Sella Rook: LAMP FOLK — PAID IN HONESTY.';
    default:
      return 'Nothing to examine.';
  }
}

export function notebookLines(world) {
  const f = world.flags;
  const mark = (done) => (done ? '[x]' : '[ ]');
  return [
    "KEEPER'S NOTEBOOK — tonight",
    `${mark(f.askedBrann)} 1. Ask Brann why the ferry waits`,
    `${mark(f.pipeReturned)} 2. Return the pipe, borrow the crank`,
    `${mark(f.housingRaised && f.wickFitted)} 3. Raise the lamp, fit a trimmed wick`,
    `${mark(f.sellaMet)} 4. Meet Sella Rook in her store`,
    `${mark(f.oilGranted)} 5. Earn the oil — honest, notebook, or Brann's word`,
    `${mark(f.oilFull)} 6. Fetch the oil (feed Miso first)`,
    `${mark(f.lampLit)} 7. Light the lamp — oil first`,
    `${mark(f.bellRung)} 8. Ring and cross — show the chit, own your lies`,
    'Rules: oil first; show the chit; own your lies.',
  ];
}
