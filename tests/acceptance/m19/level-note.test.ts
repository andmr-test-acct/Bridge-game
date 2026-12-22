// M19a acceptance, slice 2: the texts that teach selling a pier (AC-M19-03, "Text").
//
// Contract: levelNoteText (src/ui/toolbar.ts), as today, with the "To sell it" sentence changed. The browser shows it in
// data-testid="level-note" (erase-deleting.spec.ts looks there).
//
// NOT TESTED, for the user to decide: AC-M19-03 also says River crossing's hint 1 ends "…tap its dashed outline to buy it, and tap it
// with the Erase tool to sell it." M16 rewrote that hint, and it no longer mentions buying by the outline, or selling, at all. Until the
// user decides whether that sentence comes back, the only check on the hints is that none teaches the old way. That check passes today.
import { describe, expect, it } from 'vitest';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { levelNoteText } from '../../../src/ui/toolbar';
import { byId } from '../../support/level-ids';

const JOINT_AT_TOP = "A joint you've already built at its top attaches to it when you buy it.";
/** Any way of saying "select it and press Delete". */
const OLD_WAY = /\bdelete\b|select tool/i;

describe('AC-M19-03: the level note and the hints teach selling with the Erase tool', () => {
  it('AC-M19-03: the note for one pier slot, exactly (no bundled level has one slot and no riverbed any more, so this is a level made for the test)', () => {
    expect(levelNoteText({ description: 'A river.', pierSlots: [{ cost: 1500 }] })).toBe(
      `A river. To buy the pier ($1,500), tap or click its dashed outline. To sell it, tap it with the Erase tool, or tap it again with the Build tool. ${JOINT_AT_TOP}`,
    );
  });

  it.each(['river-crossing', 'heavy-river'])('AC-M19-03: the note on %s, which has a riverbed, exactly', (id) => {
    const level = byId(LEVELS, id);
    expect(level.riverbed, 'fixture check: a riverbed').toBeDefined();
    expect(levelNoteText(level)).toBe(
      `${level.description} Piers cost more in deeper water: $1,400, plus $500 for each metre of water. To buy a pier, tap or click its price tag, or its outline in the water. ` +
        `To sell it, tap it with the Erase tool, or tap it again in the water. ${JOINT_AT_TOP}`,
    );
  });

  it('AC-M19-03: no bundled level’s description or hints say to select a pier and press Delete (passes before M19a: a guard)', () => {
    const all = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON] as { id: string; description?: string; hints?: { text: string[] } }[];
    expect(all.find((l) => l.id === 'river-crossing')?.hints?.text, 'fixture check: River crossing has two hints to read').toHaveLength(2);
    for (const l of all) for (const text of [l.description ?? '', ...(l.hints?.text ?? [])]) expect(text, l.id).not.toMatch(OLD_WAY);
  });
});
