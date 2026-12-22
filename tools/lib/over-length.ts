import { memberLength, positionsOf, type Design, type Member } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';

// Match the editor's tolerance for the material limit.
const LENGTH_TOLERANCE = 1e-9;

interface OverLengthMember {
  id: string;
  material: Member['material'];
  length: number;
  maxLength: number;
}

export function overLengthMembers(level: Pick<LevelSpec, 'anchors' | 'pierSlots'>, design: Design): OverLengthMember[] {
  const positions = positionsOf(design, [...level.anchors, ...(level.pierSlots ?? [])]);
  const overLength: OverLengthMember[] = [];
  for (const member of design.members) {
    const { id, material } = member;
    const length = memberLength(member, positions);
    const { maxLength } = MATERIALS[material];
    if (length > maxLength + LENGTH_TOLERANCE) overLength.push({ id, material, length, maxLength });
  }
  return overLength;
}
