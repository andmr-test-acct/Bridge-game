// Screen-pixel distances for snapping and picking, by kind of pointer (AC-M12-03). Kept apart from the builder so the
// render code's member pick radius (AC-M14-02) can use them without a cycle.

/** Screen-pixel distances, converted to world units with the current zoom. */
export const SNAP_RADIUS_PX = 12;
export const MEMBER_PICK_PX = 8;
/** Fingers are bigger and less precise than a mouse (AC-M12-03). */
export const TOUCH_SNAP_RADIUS_PX = 28;
export const TOUCH_MEMBER_PICK_PX = 20;

export type PointerType = 'mouse' | 'touch' | 'pen';

/** Snap and pick radii (CSS px) for a kind of pointer. */
export function snapRadii(type: PointerType = 'mouse'): { joint: number; member: number } {
  return type === 'touch' ? { joint: TOUCH_SNAP_RADIUS_PX, member: TOUCH_MEMBER_PICK_PX } : { joint: SNAP_RADIUS_PX, member: MEMBER_PICK_PX };
}
