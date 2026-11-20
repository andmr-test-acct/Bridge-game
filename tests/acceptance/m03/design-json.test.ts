// M3 acceptance: design JSON (docs/acceptance/M03-builder.md, REQUIREMENTS §11).
//
// Contract:
//   src/core/design.ts: serializeDesign(d: Design): string
//                       parseDesign(json: string, opts: { anchorIds: string[] }): Design   (throws DesignError)
//   src/core/editor.ts: Editor#toJSON(): string; Editor#loadDesign(json: string): void (all-or-nothing)
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, serializeDesign } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import type { LevelSpec } from '../../../src/core/level';
import { REPO_ROOT } from '../../support/repo';

const LEVEL = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8')) as LevelSpec;
const ANCHOR_IDS = ['A1', 'A2'];

function builtEditor() {
  const ed = new Editor(LEVEL);
  ed.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'road'); // from anchor A1
  ed.addMember({ x: 2, y: -2 }, { x: 1, y: -1 }, 'wood');
  ed.addMember({ x: 1, y: -1 }, { x: 0, y: -2 }, 'wood');
  ed.addMember({ x: 2, y: -2 }, { x: 3.5, y: -1.5 }, 'wood');
  return ed;
}

describe('AC-M3-22: design JSON round trip', () => {
  it('AC-M3-22: serialize → parse gives an identical design, including anchor references', () => {
    const d = builtEditor().design;
    expect(d.members.some((m) => m.a === 'A1' || m.b === 'A1')).toBe(true);
    const json = serializeDesign(d);
    expect(parseDesign(json, { anchorIds: ANCHOR_IDS })).toEqual(d);
  });

  it('AC-M3-22: the JSON includes schemaVersion', () => {
    const parsed = JSON.parse(serializeDesign(builtEditor().design));
    expect(parsed.schemaVersion).toBe(1);
  });

  it('AC-M3-22: Editor#toJSON and Editor#loadDesign round-trip', () => {
    const a = builtEditor();
    const b = new Editor(LEVEL);
    b.loadDesign(a.toJSON());
    expect(b.design).toEqual(a.design);
  });
});

describe('AC-M3-23: invalid design JSON is rejected cleanly', () => {
  const valid = () => JSON.parse(serializeDesign(builtEditor().design));

  it('AC-M3-23: an unknown schemaVersion is rejected with a message naming it', () => {
    const bad = { ...valid(), schemaVersion: 99 };
    expect(() => parseDesign(JSON.stringify(bad), { anchorIds: ANCHOR_IDS })).toThrow(/schemaVersion.*99|99.*schemaVersion/);
  });

  it('AC-M3-23: a member referencing a missing joint is rejected with a message naming it', () => {
    const bad = valid();
    bad.members[0].b = 'J999';
    expect(() => parseDesign(JSON.stringify(bad), { anchorIds: ANCHOR_IDS })).toThrow(/J999/);
  });

  it('AC-M3-23: malformed JSON is rejected with a clear error', () => {
    expect(() => parseDesign('{ not json', { anchorIds: ANCHOR_IDS })).toThrow(/JSON/i);
  });

  it('AC-M3-23: a failed load leaves the editor exactly as it was', () => {
    const ed = builtEditor();
    const before = ed.design;
    const canUndo = ed.canUndo;
    const bad = valid();
    bad.members.at(-1).a = 'J999';
    expect(() => ed.loadDesign(JSON.stringify(bad))).toThrow(/J999/);
    expect(ed.design).toEqual(before);
    expect(ed.canUndo).toBe(canUndo);
  });
});
