// Inventory: what Tam carries, what each thing is called on the strip, and
// the examine line for every object. The strip always shows at least the
// striker, the notebook and the oil can, from the very first frame.

const ITEM_DEFS = [
  { id: 'striker', short: 'STRIKER', noun: 'flint striker' },
  { id: 'notebook', short: 'NOTEBOOK', noun: "keeper's notebook" },
  { id: 'oilcan', short: 'OIL CAN', noun: 'oil can' },
  { id: 'pipe', short: 'PIPE', noun: "Brann's pipe" },
  { id: 'crank', short: 'CRANK', noun: 'winch crank' },
  { id: 'fish', short: 'FISH', noun: 'dried fish' },
];

export function itemDef(id) {
  return ITEM_DEFS.find((i) => i.id === id) ?? null;
}

export function holdsItem(world, id) {
  if (id === 'striker' || id === 'notebook' || id === 'oilcan') return true;
  if (id === 'pipe') return world.flags.pipeHeld;
  if (id === 'crank') return world.flags.crankHeld;
  if (id === 'fish') return world.flags.fishHeld;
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
        : 'Oil can, empty. The chandler keeps spare oil for lamp folk.';
    case 'pipe':
      return "Brann's pipe, still warm from the awning sun. He will want this back.";
    case 'crank':
      return 'Winch crank, iron and honest. It fits the lamp-room winch.';
    case 'fish':
      return 'One dried fish from the ferry-cat basket. Miso has opinions about this.';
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
    `${mark(f.oilFull)} 4. Fetch the oil (mind the cat)`,
    `${mark(f.lampLit && f.bellRung)} 5. Light the lamp, ring the ferry bell`,
    'Rule: oil first. A dry wick only smokes.',
  ];
}
