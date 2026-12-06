// Dialogue: Brann remembers. His node changes after the pipe comes back,
// the tide lie is only offered after Tam has read the chart, and the dawn
// verdict quotes whatever Brann still holds against — or for — the lamp-kid.

export function brannDialogueFor(world) {
  const f = world.flags;
  let node;
  if (!f.pipeReturned) {
    node = {
      speaker: 'BRANN',
      line: f.askedBrann
        ? 'Find my pipe first, lamp-kid. Market awning, last I saw it. Then the crank is yours.'
        : 'No lamp, no crossing. Fog eats boats. And my pipe is lost somewhere in the market.',
      options: [
        { text: 'What does the lamp need?', act: 'ask-lamp' },
        ...(f.tideChartRead && !f.tideLie ? [{ text: "The tide's out, Brann. Row now.", act: 'tide-lie' }] : []),
        { text: 'Back to work, then.', act: 'leave' },
      ],
    };
  } else if (!f.lampLit) {
    node = {
      speaker: 'BRANN',
      line: 'You found my pipe, lamp-kid. Take the crank. Knock twice on that wick drawer — she sticks.',
      options: [
        { text: 'Knock twice — got it.', act: 'leave' },
        ...(f.tideChartRead && !f.tideLie ? [{ text: "The tide's out, Brann. Row now.", act: 'tide-lie' }] : []),
        { text: 'What comes after the wick?', act: 'ask-oil' },
      ],
    };
  } else {
    node = {
      speaker: 'BRANN',
      line: 'There she glows. Ring the bell, lamp-kid, and we meet the dawn. 3 coppers.',
      options: [
        { text: 'Ring it now.', act: 'leave' },
        { text: 'You row well for a grumbler.', act: 'praise' },
      ],
    };
  }
  world.dialogue = node;
  world.message = { speaker: node.speaker, text: node.line };
  return node;
}

export function misoDialogueFor(world) {
  const node = world.flags.misoFed
    ? { speaker: 'MISO', line: 'Mrrp. (The drum lid is free. The fish is history.)', options: [{ text: 'Good cat.', act: 'leave' }] }
    : { speaker: 'MISO', line: 'Mrrp. (Miso owns this lid. A dried fish might renegotiate.)', options: [{ text: 'Negotiate later.', act: 'leave' }] };
  world.dialogue = node;
  world.message = { speaker: node.speaker, text: node.line };
  return node;
}

export function chooseDialogueOption(world, index) {
  const node = world.dialogue;
  if (!node || !Number.isInteger(index) || index < 0 || index >= node.options.length) return null;
  const option = node.options[index];
  if (option.act === 'tide-lie') {
    world.flags.tideLie = true;
    world.message = { speaker: 'BRANN', text: 'Out, is it? The chart says dawn, lamp-kid. I will remember that.' };
    world.dialogue = null;
    return world.message;
  }
  if (option.act === 'ask-lamp') {
    world.message = { speaker: 'BRANN', text: 'Housing up, wick in, oil, then flame. In that order, or it smokes. My crank does the first part.' };
  } else if (option.act === 'ask-oil') {
    world.message = { speaker: 'BRANN', text: 'Oil from the market drum — lamp folk\'s privilege. Mind Miso. She taxes the lid.' };
  } else if (option.act === 'praise') {
    world.message = { speaker: 'BRANN', text: 'Hmph. Forty years on this river. Dawn 06:10, and we will be midstream for it.' };
  } else {
    world.message = { speaker: 'TAM', text: 'Back to it, then. The fog is not getting thinner.' };
  }
  world.dialogue = null;
  return world.message;
}

export function closeDialogue(world) {
  world.dialogue = null;
  return null;
}

export function endingVerdict(world) {
  const f = world.flags;
  if (f.tideLie) return 'You lied about the tide, lamp-kid. Cross anyway. Dawn forgives faster than I do.';
  if (f.pipeReturned) return 'Pipe found, lamp lit, dawn met. You will do, lamp-kid. You will do.';
  return 'Lamp lit, dawn met. Cross, lamp-kid.';
}

export function endingStats(world) {
  const f = world.flags;
  const stepsDone = [f.askedBrann, f.pipeReturned, f.housingRaised && f.wickFitted, f.oilFull, f.lampLit && f.bellRung]
    .filter(Boolean).length;
  return {
    stepsDone,
    clockSec: world.clockSec,
    notebookOpens: world.notebookOpens,
    verdict: endingVerdict(world),
  };
}
