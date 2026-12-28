// "Help me fix it": its words (M23, AC-M23-42 to 47). Data only; `fix.ts` picks from them.

const MARKED = "It's marked on your bridge.";
const SHARE = 'Share the load';
const LEVEL = ['Make the road level', 'Look for a steep piece or a step.'] as const;
const TRY = 'Try {list}.';
const LINE = '{line}';
const TRIANGLES = 'Hold the road up with triangles';

/** For each kind of failure: the first fall's title and question, then the tip's title and text. {line} is the result's sentence, {list} what's possible. */
export const ROWS = {
  piece: [LINE, 'What could make it stronger there?', 'Make the weak spot stronger', TRY],
  road: [LINE, 'What could take some of the load off it?', 'Take some of the load off it', TRY],
  support: [LINE, 'What else could help hold your bridge up?', SHARE, 'Look for more supports to build from.'],
  stonePulled: [LINE, 'What shape would squeeze every stone?', 'Try an arch', 'Its curve squeezes every stone.'],
  stoneCrushed: [LINE, 'What could share the load?', SHARE, 'Try a deeper arch, or more stones.'],
  slack: ['A cable went slack', 'What was it being asked to do?', 'Use cables only where they pull', "Wood and steel can push. A cable can't."],
  bareRoad: ['Nothing is holding the road up', 'What shape could keep it straight?', TRIANGLES, "Triangles can't fold, so they keep the road straight."],
  looseTops: ['Your triangles tipped over', 'What could hold their tops together?', 'Stop the triangles tipping', 'Their tops are loose. Hold them together.'],
  folded: ['Part of your bridge folded', "Which shape can't fold?", 'Add triangles', "A shape with four sides can fold. A triangle can't."],
  gap: ["There's a hole in the road", 'Can you see where it is?', 'Fill the gap with road', 'You may need several pieces, joined end to end.'],
  roadEnd: ['The road stops too soon', 'Does it reach both banks?', 'Take the road all the way to the bank', 'Wheels need road the whole way.'],
  notRoad: ['Wheels only roll on road', 'Is it road all the way across?', 'Make the whole way across road', 'Then hold it up with your other materials.'],
  tilt: ['The road tipped too far', 'What could hold it level?', TRIANGLES, 'They stop it sagging and tipping.'],
  slope: ['The road is too steep', 'What could make the climb gentler?', 'Make the road flatter', 'Nothing can climb more than 1 m in every 4 m.'],
  step: ["There's a step in the road", 'Does the road meet the bank?', 'Line the road up with the bank', 'Both sides should be level.'],
  stuck: ['The traffic stopped', 'Is any of the road steep or uneven?', ...LEVEL],
  timeout: ['Time ran out', 'What slowed the traffic down?', ...LEVEL],
  other: [LINE, 'What could make it stronger there?', 'Watch it again', 'Rewatch shows where it went wrong.'],
} as const;

export const FIX_WORDS = {
  name: 'Help me fix it',
  /** In the order of FIX_STEPS. */
  steps: ['Try this', 'Where', 'Why', 'Rewatch'],
  back: 'Back to build',
  close: 'Close',
  ok: 'Got it',
  more: { where: 'Show me where', hint: 'Show me a hint', nextHint: 'Show me the next hint', hints: 'See my hints again', forces: 'Open Force Analysis', physics: 'The physics', again: 'Play again' },
  noSupport: 'Try a lighter bridge.',
  list: { stronger: 'a stronger material', taller: 'a taller bridge', support: 'more support', none: 'a different shape' },
  budget: ['It holds! Now make it cheaper', 'Try cheaper materials, fewer pieces or a different shape.', 'Try a different shape, or fewer pieces.'],
  where: {
    piece: ['This piece gave way', `${MARKED} Force Analysis shows how hard the others work.`],
    slack: ['A cable went slack, then this piece gave way', `${MARKED} Force Analysis shows how hard the others work.`],
    support: ['This support carried too much', MARKED],
    joints: ['These joints can move', "They're marked on your bridge."],
    place: ["Here's where it went wrong", MARKED],
    none: ['Nothing gave way', 'Rewatch shows where the traffic stopped.'],
    budget: ['Look for pieces that hardly work', 'In Force Analysis, tap the green ones to see how little they do.'],
  },
  whyShape: ['A better shape costs less', 'One that shares the load well needs less material.'],
  whyBudget: ['Stronger pieces cost more', 'Use them only where a piece works hard. Something cheaper is enough for the rest.'],
  rewatch: { broke: 'Watch the moment it broke', happened: 'Watch what happened', text: 'In slow motion, from just before.' },
} as const;
