import { emptyDesign, type Design } from '../core/design';
import { Editor } from '../core/editor';
import { packOf } from '../levels/packs';
import type { CampaignView } from './campaign-view';
import { eligible } from './catalogue';
import { checkImport } from './import-check';
import { rulesFor, scenarioOf } from './save-format';
import type { Remix, Result } from './store';

type Start = Exclude<Remix['start'], 'copy'>;
type Choice = { start: Start } & Result<Omit<Remix, 'name' | 'start'>>;

export function startOptions(view: CampaignView, levelId: string): Result<{ choices: Choice[] }> {
  const pack = packOf(levelId);
  const source = pack?.levels.find(level => level.id === levelId);
  if (!pack || !source) return { ok: false, reason: 'This level is no longer available.' };
  if (!eligible(view, levelId)) return { ok: false, reason: 'Open this level and earn a star to remix it.' };

  const packId = pack.id;
  const scenario = scenarioOf(source);
  const rules = rulesFor(source);
  const level = { ...scenario, id: levelId, materials: source.materials };

  function choice(start: Start, design: Design | null): Choice {
    if (!design) return { start, ok: false, reason: `No saved ${start} bridge is available.` };
    // Only create knows the key and complete save. Check the design alone here.
    const result = checkImport(design, scenario, rules, '', '');
    if (!result.ok) return { start, ...result };
    return { start, ok: true, packId, ...structuredClone({ level, design }) };
  }

  function road(): Choice {
    // The scenario omits the campaign pack, so world levels can use Lay road too.
    const editor = new Editor({ ...level, materials: rules.materials });
    const edit = editor.layRoad();
    const design = editor.design;
    if (!edit.ok || !edit.changed || !design.members.length) {
      return { start: 'road', ok: false, reason: edit.reason ?? "Can't lay a road here." };
    }
    return choice('road', design);
  }

  return { ok: true, choices: [
    choice('empty', emptyDesign()),
    road(),
    choice('best', view.best(levelId)),
    choice('last', view.last(levelId)),
  ] };
}
