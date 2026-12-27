import { expect, it } from 'vitest';
import { createEvents } from '../../../src/physics/events/engine';
import { launch } from '../../../src/physics/events/rock';

it('monster visits do not advance the shared quake and rock-fall seed counter', () => {
  const events = createEvents({ version: 1, kind: 'quake', strength: 'strong', startFrame: 0, seed: 41 });
  events.beginFrame(0);
  events.command({ type: 'thump', strength: 'extreme', aim: 8 });
  events.beginFrame(60);
  events.command({ type: 'rocks', strength: 'strong', aim: 7 });
  events.beginFrame(120);
  expect(events.bodies).toEqual(launch('strong', 7, 42));
  events.command({ type: 'thump', strength: 'strong', aim: 5 });
  events.beginFrame(180);
  events.command({ type: 'rocks', strength: 'extreme', aim: 7 });
  events.beginFrame(240);
  expect(events.bodies).toEqual(launch('extreme', 7, 43));
});
