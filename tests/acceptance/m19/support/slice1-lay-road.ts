// Slice 1 (AC-M19-05): the part of `Editor` that Lay road adds (src/core/editor.ts). Types and accessors only.
//
//   get canLayRoad(): boolean   a getter, like canUndo, canRedo and hasStructure
//   layRoad(): EditResult       the same result shape as the other edits: { ok: true, changed: true } when it lays the road,
//                               { ok: false, reason } when a piece fails the editor's checks (nothing is added);
//                               when it isn't offered it changes nothing (`changed` is not true).
import type { EditResult, Editor } from '../../../../src/core/editor';

export type RoadEditor = Editor & { readonly canLayRoad: boolean; layRoad(): EditResult };
export const roadEditor = (e: Editor): RoadEditor => e as unknown as RoadEditor;
