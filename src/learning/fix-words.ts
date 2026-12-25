// "Help me fix it": its words (M23, AC-M23-42 to 47). Data only; `fix.ts` picks from them.

/** For each kind of failure: the first fall's title and question, then the tip's title and text. {line} is the result's sentence, {list} what's possible. */
export const ROWS = {
  piece: ['{line}', 'What could make it stronger there?', 'Make it stronger there', 'Try {list}.'],
  road: ['{line}', 'What could take some of the load off it?', 'Take some of the load off it', 'Try {list}.'],
  support: ['{line}', 'What else could help hold your bridge up?', 'Share the load', 'Look for more supports to build from.'],
  stonePulled: ['{line}', 'What shape would squeeze every stone?', 'Try an arch', 'Its curve squeezes every stone.'],
  stoneCrushed: ['{line}', 'What could share the load?', 'Share the load', 'Try a deeper arch, or more stones.'],
  slack: ['A cable went slack', 'What was it being asked to do?', 'Use cables only where they pull', "Wood and steel can push. A cable can't."],
  bareRoad: ['Nothing is holding the road up', 'What shape could keep it straight?', 'Hold the road up with triangles', "Triangles can't fold, so they keep the road straight."],
  looseTops: ['Your triangles tipped over', 'What could hold their tops together?', 'Stop the triangles tipping', 'Their tops are loose. Hold them together.'],
  folded: ['Part of your bridge folded', "Which shape can't fold?", 'Add triangles', "A shape with four sides can fold. A triangle can't."],
  gap: ["There's a hole in the road", 'Can you see where it is?', 'Fill the gap with road', 'You may need several pieces, joined end to end.'],
  roadEnd: ['The road stops too soon', 'Does it reach both banks?', 'Take the road all the way to the bank', 'Wheels need road the whole way.'],
  notRoad: ['Wheels only roll on road', 'Is it road all the way across?', 'Make the whole way across road', 'Then hold it up with your other materials.'],
  tilt: ['The road tipped too far', 'What could hold it level?', 'Hold the road up with triangles', 'They stop it sagging and tipping.'],
  slope: ['The road is too steep', 'What could make the climb gentler?', 'Make the road flatter', 'Nothing can climb more than 1 m in every 4 m.'],
  step: ["There's a step in the road", 'Does the road meet the bank?', 'Line the road up with the bank', 'Both sides should be level.'],
  stuck: ['The traffic stopped', 'Is any of the road steep or uneven?', 'Make the road level', 'Look for a steep piece or a step.'],
  timeout: ['Time ran out', 'What slowed the traffic down?', 'Make the road level', 'Look for a steep piece or a step.'],
  other: ['{line}', 'What could make it stronger there?', 'Watch it again', 'Rewatch shows where it went wrong.'],
} as const;

export const FIX_WORDS = {
  name: 'Help me fix it',
  steps: { try: 'Try this', where: 'Where', why: 'Why', rewatch: 'Rewatch' },
  back: 'Back to build',
  close: 'Close',
  ok: 'Got it',
  more: { where: 'Show me where', hint: 'Show me a hint', forces: 'Open Force Analysis', physics: 'The physics', again: 'Play again' },
  noSupport: 'Try a lighter bridge.',
  list: { stronger: 'a stronger material', taller: 'a taller bridge', support: 'more support', none: 'a different shape' },
  budget: ['It holds! Now make it cheaper', 'Try cheaper materials, or fewer pieces.', 'Try fewer pieces.'],
  where: {
    piece: ['This piece gave way', "It's marked on your bridge. Force Analysis shows how hard the others work."],
    support: ['This support carried too much', "It's marked on your bridge."],
    joints: ['These joints can move', "They're marked on your bridge."],
    place: ["Here's where it went wrong", "It's marked on your bridge."],
    none: ['Look for the reddest pieces', 'Force Analysis shows how hard each one works.'],
    budget: ['Look for the palest pieces', 'Force Analysis shows which ones hardly work.'],
  },
  whyBudget: ['Stronger pieces cost more', 'Use them only where a piece works hard. Something cheaper is enough for the rest.'],
  rewatch: { broke: 'Watch the moment it broke', happened: 'Watch what happened', text: 'In slow motion, from just before.' },
} as const;
