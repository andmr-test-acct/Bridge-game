// Revised 2026-12-25 (M23, Help me fix it; the user agreed): the offer waits for a third loss in a row.
// M23 slice 2: the demo's script and what it leaves alone, the offer of a hint, one thing at a time, and the words (AC-M23-12, 13, 15, 16, 17).
// Contract: the end of support/game.ts.
import { describe, expect, it } from 'vitest';
import { DEMO_SECONDS, demoAt, firstAt, PART, stillOf } from '../../../src/learning/demo';
import { BUILD_TIPS, BUTTONS, DEMOS, INTROS, MATERIAL_TIPS, WORDS } from '../../../src/learning/intros';
import { kept, RIVER, roadOnly, savedRecord } from '../m17/support/engineer';
import { gameOn, IDS, open, openOn, piece, pressAt, run, SEEN_KEY, upTo, type Setup, type Slice2Game } from './support/game';
import { SLICE_2 } from './support/words';

const GAP = 'wider-gap';
const on = (id: string, setup: Setup = {}) => {
  const g = openOn(id, setup);
  return { ...g, game: g.game as Slice2Game };
};

describe('AC-M23-12: the words of the demo, Level 2’s card, the offer and Help', () => {
  it('AC-M23-12: the demo’s three parts and its buttons', () => {
    expect(WORDS.demo.map((d) => [d.title, d.text])).toEqual(SLICE_2.demo);
    expect(WORDS.demo.map((d) => d.control)).toEqual(['mirror-toggle', 'undo', 'redo']);
    expect({ skip: WORDS.skip, back: WORDS.back, again: WORDS.playAgain, done: WORDS.startBuilding, next: WORDS.next }).toEqual(SLICE_2.demoButtons);
  });

  it('AC-M23-12: Level 2’s card, in at most 140 characters, with a picture and nothing to unlock', () => {
    const card = INTROS.find((i) => i.level === GAP);
    expect({ title: card?.title, unlock: card?.unlock ?? null, text: card?.text }).toEqual(SLICE_2.card[GAP]);
    expect(card!.text.length).toBeLessThanOrEqual(140);
    expect(card!.picture).toContain('<svg');
  });

  it('AC-M23-16: the offer', () => {
    expect(WORDS.offer).toEqual(SLICE_2.offer);
  });

  // Revised 2026-12-25 (Help; the user agreed): four tabs, with building advice and materials apart.
  it('AC-M23-15: Help’s tabs, and what the buttons do', () => {
    // M30 revision (AC-M30-01): Demos is no longer a tab, so its old words aren't pinned.
    const { demos: _demos, play: _play, ...help } = SLICE_2.help;
    expect(WORDS.help).toMatchObject(help);
    // M30 revision (AC-M30-05): the same three columns; which column a new button is in isn't fixed, and "Other keys" and View's "(G)" are
    // for a mouse only (m30/help.spec.ts).
    expect(BUTTONS.map((c) => c.title)).toEqual(Object.keys(SLICE_2.buttons));
    const rows = BUTTONS.flatMap((c) => c.rows).filter(([name]) => name !== 'Other keys').map(([name, does]) => [name, does.replace(/ \(G\)$/, '').replace(/’/g, "'")]);
    expect(Object.fromEntries(rows)).toEqual(Object.assign({}, ...Object.values(SLICE_2.buttons)));
  });
});

describe('AC-M23-35: building advice and materials are apart', () => {
  it('AC-M23-35: each list, in play order, with the level that brings each in', () => {
    for (const [list, expected] of [[BUILD_TIPS, SLICE_2.build], [MATERIAL_TIPS, SLICE_2.materials]] as const)
      expect(list.map((l) => [l.level, l.title, l.text])).toEqual(expected);
    for (const l of [...BUILD_TIPS, ...MATERIAL_TIPS]) expect(l.picture ?? INTROS.find((i) => i.level === l.level)?.picture, `${l.title}: a picture`).toContain('<svg');
  });
});

describe('AC-M23-37: "Your first bridge"', () => {
  const frames = Array.from({ length: Math.round(DEMO_SECONDS * 20) + 1 }, (_, i) => firstAt(i / 20));
  const ends = [0, 1, 2].map((p) => firstAt(stillOf(p)));
  const materials = (f: ReturnType<typeof firstAt>) => f.design.members.map((m) => m.material);

  it('AC-M23-37: its two demos, and the words of its three steps', () => {
    expect(DEMOS.map((d) => [d.kind, d.title, d.text])).toEqual(SLICE_2.demos);
    for (const d of DEMOS) expect(d.picture).toContain('<svg');
    expect(WORDS.firstTitle).toBe(SLICE_2.demos[0][1]);
    expect(WORDS.first.map((d) => [d.title, d.text])).toEqual(SLICE_2.first);
    expect(WORDS.first.map((d) => d.control)).toEqual(['lay-road', 'material-wood', 'test-start']);
  });

  it('AC-M23-37: the road, then the triangles, then their tops, placed by the game’s own editor', () => {
    expect(frames.map((f) => f.part)).toEqual(frames.map((f) => f.part).sort());
    expect(frames.filter((f) => f.part === 0)).toHaveLength(PART * 20);
    expect(materials(ends[0])).toEqual(Array(4).fill('road'));
    expect(materials(ends[1]).filter((m) => m === 'wood')).toHaveLength(8);
    expect(materials(ends[2]).filter((m) => m === 'wood')).toHaveLength(11);
    expect(new Set(frames.map((f) => f.button).filter(Boolean)), 'the one button it presses').toEqual(new Set(['Lay road']));
    expect(frames.every((f) => !f.mirror), 'no Mirror').toBe(true);
    for (const part of [1, 2]) expect(frames.some((f) => f.part === part && f.finger), `step ${part + 1}: a finger`).toBe(true);
  });

  it('AC-M23-37: its bridge is the guide’s: $1,666, and it passes with three stars and earns the badge', () => {
    const { game } = on('first-crossing');
    expect(run(game, ends[2].design as never)).toMatchObject({ passed: true, stars: 3, cost: 1666 });
    expect(game.engineerLine).toBe("Engineer's badge earned!");
  });

  it('AC-M23-37: it touches nothing of yours, and doesn’t count as having seen Level 2’s demo', () => {
    const g = on(GAP);
    const { game } = g;
    expect([game.demoShown, game.demoKind], 'fixture check: Level 2’s plays').toEqual([true, 'faster']);
    game.setHelp(true);
    game.playDemo('first');
    expect([game.demoShown, game.demoKind, game.helpOpen]).toEqual([true, 'first', false]);
    game.closeDemo();
    expect(g.seen(), 'not written down').toEqual([]);
    expect([game.demoShown, game.demoKind], 'Level 2’s still comes').toEqual([true, 'faster']);
    game.closeDemo();
    expect(g.seen()).toEqual(['demo']);
    expect(game.editor.design.members).toHaveLength(0);
  });
});

describe('AC-M23-13: the demo is made by the game’s own editor, and touches nothing of yours', () => {
  const frames = Array.from({ length: Math.round(DEMO_SECONDS * 20) + 1 }, (_, i) => demoAt(i / 20));
  const place = (f: ReturnType<typeof demoAt>, id: string) => f.design.joints.find((j) => j.id === id) ?? { A1: { x: 0, y: 0 }, A2: { x: 8, y: 0 }, A3: { x: 0, y: -2 }, A4: { x: 8, y: -2 } }[id]!;
  const count = (f: ReturnType<typeof demoAt>) => f.design.members.length;

  it('AC-M23-12: it takes about 12 seconds, in three parts of 3 to 5 seconds each, in order', () => {
    expect(DEMO_SECONDS).toBeGreaterThanOrEqual(10);
    expect(DEMO_SECONDS).toBeLessThanOrEqual(14);
    for (const part of [0, 1, 2]) {
      const seconds = frames.filter((f) => f.part === part).length / 20;
      expect(seconds, `part ${part + 1}`).toBeGreaterThanOrEqual(3);
      expect(seconds, `part ${part + 1}`).toBeLessThanOrEqual(5);
    }
    expect(frames.map((f) => f.part)).toEqual(frames.map((f) => f.part).sort());
    expect([frames[0].done, frames.at(-2)!.done, demoAt(DEMO_SECONDS).done, demoAt(DEMO_SECONDS + 60).done]).toEqual([false, false, true, true]);
  });

  it('AC-M23-13: part 1 builds with Mirror on: each piece placed by the finger comes with its reflection', () => {
    const first = frames.filter((f) => f.part === 0);
    let placed = 0;
    first.slice(1).forEach((f, i) => {
      const before = new Set(first[i].design.members.map((m) => m.id));
      const added = f.design.members.filter((m) => !before.has(m.id));
      if (!added.length) return;
      placed++;
      expect(f.mirror, 'with Mirror on').toBe(true);
      expect(added, 'the piece and its reflection').toHaveLength(2);
      const xs = added.map((m) => [place(f, m.a), place(f, m.b)].map((p) => p.x).sort((a, b) => a - b));
      expect(xs[0], 'the same piece, reflected in the middle of the gap').toEqual([8 - xs[1][1], 8 - xs[1][0]]);
      expect(f.finger, 'the finger is there').not.toBeNull();
      expect(added.some((m) => [m.a, m.b].some((id) => Math.hypot(place(f, id).x - f.finger!.x, place(f, id).y - f.finger!.y) < 1e-6)), 'at the end of the piece').toBe(true);
    });
    expect(placed, 'pieces placed').toBeGreaterThanOrEqual(2);
  });

  it('AC-M23-13: part 2 takes back the last step and part 3 brings it back: one press each, as Undo and Redo do for you', () => {
    const last = (part: number) => frames.filter((f) => f.part === part).at(-1)!;
    expect(count(last(1)), 'Undo takes both pieces: they were one step').toBe(count(last(0)) - 2);
    expect(last(2).design, 'Redo brings the same bridge back').toEqual(last(0).design);
    for (const part of [1, 2]) {
      const sizes = frames.filter((f) => f.part === part).map(count);
      expect(new Set(sizes).size, `part ${part + 1}: you see it before and after`).toBe(2);
    }
  });

  /** Everything of yours that the demo mustn't change. */
  const yours = (g: ReturnType<typeof on>) => {
    const { game } = g;
    const b = game.builder.info();
    return {
      design: game.editor.design, cost: game.editor.cost(), undo: b.canUndo, redo: b.canRedo, tool: b.tool, material: b.material, mirror: b.mirror, grid: b.gridSize, selection: b.selection,
      hints: game.hintsRevealed(), assisted: game.visitAssisted, levels: game.levelList(), saved: g.data.get('bridge-game.progress'), level: game.level.id,
    };
  };

  it('AC-M23-12: it plays by itself the first time you open Wider gap, once, and then its card shows; it isn’t written down until you close it', () => {
    const g = on(GAP);
    expect([g.game.demoShown, g.game.introShown, g.seen()]).toEqual([true, null, []]);
    g.game.back();
    open(g.game, GAP);
    expect(g.game.demoShown, 'not skipped yet').toBe(true);
    const before = yours(g);
    g.game.closeDemo();
    expect([g.game.demoShown, g.game.introShown?.level]).toEqual([false, GAP]);
    expect(g.seen()).toEqual(['demo']);
    expect(yours(g)).toEqual(before);
    g.game.closeIntro();
    g.game.back();
    open(g.game, GAP);
    expect([g.game.demoShown, g.game.introShown]).toEqual([false, null]);
    expect(on(GAP, { stored: { [SEEN_KEY]: 'demo' } }).game.demoShown, 'after a reload').toBe(false);
  });

  it('AC-M23-12: not on another level, nor if you’ve passed Wider gap, nor in the sandbox; when storage refuses, the page remembers', () => {
    for (const id of ['first-crossing', 'stronger-stuff', 'marsh']) expect(on(id).game.demoShown, id).toBe(false);
    expect(on(GAP, { levels: { [GAP]: savedRecord(1, null) } }).game.demoShown, 'passed').toBe(false);
    const copy = gameOn({ levels: upTo(GAP) }).game as Slice2Game;
    copy.openCustom(on(GAP).game.level);
    expect([copy.level.id, copy.demoShown], 'a custom level').toEqual([GAP, false]);
    copy.openSandbox();
    expect(copy.demoShown, 'the sandbox').toBe(false);
    const g = on(GAP, { refuses: true });
    g.game.closeDemo();
    g.game.back();
    open(g.game, GAP);
    expect(g.game.demoShown).toBe(false);
  });

  it('AC-M23-13: from Help in the middle of a level, with Mirror on, a tool picked and steps to undo and redo: all as it was, then and after it’s skipped', () => {
    const g = on(RIVER, { stored: { [SEEN_KEY]: RIVER } });
    const { game } = g;
    piece(game, { x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    piece(game, { x: 0, y: 0 }, { x: 1, y: 1 });
    piece(game, { x: 1, y: 1 }, { x: 2, y: 0 }, 'steel');
    game.builder.undo();
    game.builder.toggleMirror();
    game.builder.setTool('erase');
    const before = yours(g);
    expect(before, 'fixture check').toMatchObject({ undo: true, redo: true, mirror: true, tool: 'erase', material: 'steel' });
    game.setHelp(true);
    game.playDemo('faster');
    expect([game.demoShown, game.helpOpen], 'one at a time').toEqual([true, false]);
    for (let t = 0; t < 5; t += 0.5) demoAt(t);
    expect(yours(g), 'half-way through').toEqual(before);
    game.closeDemo();
    expect(game.demoShown).toBe(false);
    expect(yours(g), 'skipped').toEqual(before);
    game.builder.redo();
    expect(game.editor.design.members, 'your own Redo still works').toHaveLength(3);
  });
});

describe('AC-M23-16: the offer of a hint', () => {
  const seenCard = (id: string, more = '') => ({ stored: { [SEEN_KEY]: `demo,${id}${more}` } });
  const lose = (game: Slice2Game, id = RIVER) => {
    expect(run(game, roadOnly(kept(id))).outcome, 'fixture check: it falls').toBe('lose');
    game.leaveResult('back');
  };
  /** Building away: a press every 20 seconds. */
  const build = (game: Slice2Game, seconds: number) => {
    for (let t = 0; t < seconds; t++) {
      if (t % 20 === 0) game.touch();
      game.tick(1);
    }
  };

  it('AC-M23-16: after two failed tests in a row on a level, back in Build; not after one', () => {
    const g = on(RIVER, seenCard(RIVER));
    lose(g.game);
    expect(g.game.offerShown, 'one').toBe(false);
    lose(g.game);
    expect(g.game.offerShown, 'two').toBe(false); // M23 revision
    run(g.game, roadOnly(kept(RIVER)));
    expect(g.game.offerShown, 'not beside the result').toBe(false);
    g.game.leaveResult('back');
    expect(g.game.offerShown, 'three').toBe(true);
    expect([g.game.hintsRevealed(), g.game.visitAssisted], 'it reveals nothing and isn’t a hint').toEqual([0, false]);
    g.game.closeOffer();
    expect(g.game.offerShown).toBe(false);
    lose(g.game);
    lose(g.game);
    lose(g.game);
    expect(g.game.offerShown, 'at most once a level').toBe(false);
    g.game.back();
    open(g.game, RIVER);
    lose(g.game);
    lose(g.game);
    lose(g.game);
    expect(g.game.offerShown, 'nor on the next visit').toBe(false);
  });

  it('AC-M23-16: losses on different levels aren’t in a row on one', () => {
    const { game } = on(RIVER, { levels: { [GAP]: savedRecord(1, null), 'stronger-stuff': savedRecord(0, null), 'soft-ground': savedRecord(1, null) }, stored: { [SEEN_KEY]: `demo,${RIVER},stronger-stuff` } });
    lose(game);
    lose(game);
    open(game, 'stronger-stuff');
    lose(game, 'stronger-stuff');
    lose(game, 'stronger-stuff');
    expect(game.offerShown).toBe(false);
    lose(game, 'stronger-stuff');
    expect(game.offerShown, 'fixture check: the third one there').toBe(true);
  });

  it('AC-M23-16: after three minutes in Build without a test; a test starts the count again', () => {
    const { game } = on(RIVER, seenCard(RIVER));
    build(game, 170);
    expect(game.offerShown, '2 min 50 s').toBe(false);
    build(game, 15);
    expect(game.offerShown, '3 min 5 s').toBe(true);

    const again = on(RIVER, seenCard(RIVER)).game;
    build(again, 170);
    lose(again);
    build(again, 170);
    expect(again.offerShown, 'since the last test').toBe(false);
    build(again, 15);
    expect(again.offerShown).toBe(true);
  });

  it('AC-M23-16: time doesn’t count when nothing’s been touched for a minute, nor while a card, the demo or Help is open, nor in a test', () => {
    const idle = on(RIVER, seenCard(RIVER)).game;
    idle.touch();
    for (let t = 0; t < 1_200; t++) idle.tick(1);
    expect(idle.offerShown, '20 minutes away').toBe(false);
    build(idle, 100);
    expect(idle.offerShown, 'back for 1 min 40 s').toBe(false);
    build(idle, 85);
    expect(idle.offerShown, 'back for over 3 min').toBe(true);

    const card = on(RIVER).game;
    build(card, 400);
    expect([card.introShown?.level, card.offerShown], 'its card is up').toEqual([RIVER, false]);
    card.closeIntro();
    build(card, 170);
    expect(card.offerShown, 'counted from when it closed').toBe(false);
    build(card, 15);
    expect(card.offerShown).toBe(true);

    const demo = on(GAP).game;
    build(demo, 400);
    demo.closeDemo();
    demo.closeIntro();
    expect(demo.offerShown, 'the demo').toBe(false);
    const help = on(RIVER, seenCard(RIVER)).game;
    help.setHelp(true);
    build(help, 400);
    help.setHelp(false);
    expect(help.offerShown, 'Help').toBe(false);
    build(help, 185);
    expect(help.offerShown, 'fixture check').toBe(true);
  });

  it('AC-M23-16: pressing Hint closes it; once you’ve used a hint anywhere there’s never another, also from a save from before M23', () => {
    const g = on(RIVER, seenCard(RIVER));
    lose(g.game);
    lose(g.game);
    lose(g.game);
    expect(g.game.offerShown, 'fixture check').toBe(true);
    g.game.revealHint();
    expect([g.game.offerShown, g.game.hintsRevealed()]).toEqual([false, 1]);
    const threeLosses = (setup: Setup) => {
      const { game } = on(RIVER, setup);
      lose(game);
      lose(game);
      lose(game);
      return game.offerShown;
    };
    expect(threeLosses({ levels: { 'soft-ground': savedRecord(1, null, null, 1) }, ...seenCard(RIVER) }), 'a hint on Soft ground, long ago').toBe(false);
    expect(threeLosses(seenCard(RIVER, ',hint-offer:soft-ground')), 'offered on another level').toBe(true);
    expect(threeLosses(seenCard(RIVER, `,hint-offer:${RIVER}`)), 'offered here before').toBe(false);
  });

  it('AC-M23-16: not on First crossing while its guide is on, not on a level you’ve passed, not in the sandbox', () => {
    const first = on('first-crossing').game;
    lose(first, 'first-crossing');
    lose(first, 'first-crossing');
    lose(first, 'first-crossing');
    build(first, 200);
    expect([first.tourShown, first.offerShown]).toEqual([true, false]);
    const skipped = on('first-crossing').game;
    skipped.askTour(false);
    lose(skipped, 'first-crossing');
    lose(skipped, 'first-crossing');
    lose(skipped, 'first-crossing');
    expect(skipped.offerShown, 'the guide skipped').toBe(true);

    const passed = on(RIVER, { levels: { [RIVER]: savedRecord(1, null) } }).game;
    lose(passed);
    lose(passed);
    lose(passed);
    build(passed, 200);
    expect(passed.offerShown, 'passed').toBe(false);
    const sandbox = gameOn({ levels: upTo(RIVER) }).game as Slice2Game;
    sandbox.openSandbox();
    build(sandbox, 200);
    expect(sandbox.offerShown, 'the sandbox').toBe(false);
  });
});

describe('AC-M23-17: one thing at a time', () => {
  /** What's showing, by name. With Help or the demo up, the page hides the Level 1 guide (s2-help.spec.ts). */
  const showing = (g: Slice2Game): string[] => {
    const over = g.helpOpen || g.demoShown;
    const all = { guide: g.tourShown && !over && !g.badgeCard, demo: g.demoShown, card: !!g.introShown, badge: !!g.badgeCard && !g.replay, unlock: !!g.unlock && !g.replay, discovery: !!g.discovery, support: !!g.supportCard, offer: g.offerShown, help: g.helpOpen };
    return Object.entries(all).flatMap(([name, up]) => (up ? [name] : []));
  };
  const select = (g: Slice2Game, at: { x: number; y: number }) => {
    g.builder.setTool('select');
    pressAt(g, at);
  };

  it('AC-M23-17: opening Help or tapping a support closes a card or an offer; everything else waits its turn', () => {
    const { game } = on('soft-ground');
    expect(showing(game)).toEqual(['card']);
    select(game, { x: 0, y: -2 });
    expect(showing(game), 'a support tapped').toEqual(['support']);
    game.setHelp(true);
    expect(showing(game), 'Help').toEqual(['help']);
    game.setHelp(false);
    expect(showing(game), 'the card stays closed').not.toContain('card');
    game.askIntro();
    expect(showing(game), 'asked for').toEqual(['card']);
    game.setHelp(true);
    game.setHelp(false);
    expect(showing(game), 'closed by Help').toEqual([]);

    for (let i = 0; i < 3; i++) {
      run(game, roadOnly(kept('soft-ground')));
      game.leaveResult('back');
    }
    expect(showing(game)).toEqual(['offer']);
    select(game, { x: 0, y: -2 });
    expect(showing(game), 'a support closes an offer').toEqual(['support']);
    pressAt(game, { x: 4, y: 3 });
    expect(showing(game), 'for good').toEqual([]);
  });

  it('AC-M23-17: Level 2: the demo, then the card, then an offer that was waiting; the discovery waits for its next piece', () => {
    const { game } = on(GAP);
    // M23 revision (AC-M23-17, 82): these pieces mirror each other. Mirror has been used, so its introduction stays away.
    for (let i = 0; i < 2; i++) game.builder.toggleMirror();
    piece(game, { x: 0, y: 0 }, { x: 1, y: -1 });
    expect(showing(game), 'building below while the demo plays').toEqual(['demo']);
    for (let i = 0; i < 3; i++) {
      run(game, roadOnly(kept(GAP)));
      game.leaveResult('back');
    }
    expect(showing(game)).toEqual(['demo']);
    game.closeDemo();
    expect(showing(game)).toEqual(['card']);
    game.closeIntro();
    expect(showing(game), 'the offer had to wait').toEqual(['offer']);
    piece(game, { x: 12, y: 0 }, { x: 11, y: -1 });
    expect(showing(game).length, 'still one').toBeLessThanOrEqual(1);
    game.closeOffer();
    piece(game, { x: 12, y: -2 }, { x: 11, y: -1 });
    expect(showing(game), 'the next piece below the road').toEqual(['discovery']);
    game.setHelp(true);
    expect(showing(game)).toEqual(['help']);
  });

  it('AC-M23-17: on First crossing the guide goes first: no support’s card, discovery or offer shows with it', () => {
    const { game } = on('first-crossing');
    expect(showing(game)).toEqual(['guide']);
    game.startTour();
    piece(game, { x: 0, y: 0 }, { x: 0, y: -2 });
    expect(showing(game)).toEqual(['guide']);
    select(game, { x: 8, y: 0 });
    expect(showing(game)).toEqual(['guide']);
    game.playDemo('faster');
    expect(showing(game), 'the demo, asked for from Help').toEqual(['demo']);
    game.closeDemo();
    expect(showing(game)).toEqual(['guide']);
  });

  // Revised 2026-12-25 (the user's play-test: AC-M23-24): the badge comes first, then the unlock.
  it('AC-M23-17: beside a result there’s the badge, then the unlock, and nothing else', () => {
    const { game } = on(GAP);
    run(game, kept(GAP));
    expect(showing(game)).toEqual(['badge']);
    game.closeBadge();
    expect(showing(game)).toEqual(['unlock']);
    game.setHelp(true);
    expect(showing(game), 'Help has no button there').toEqual(['unlock']);
    game.leaveResult('back');
    expect(showing(game), 'passed: no demo and no card').toEqual([]);
    expect(IDS.length).toBeGreaterThan(9);
  });
});
