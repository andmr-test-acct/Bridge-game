// M14e2 helper, pure maths with no app imports (so browser specs can use it): the room AC-M14-38 asks for right of the goal flag's pole.
// Revised 2026-12-09 (flag cloth in metres): room(zoom) = max(30, flagClothPx(zoom).width + 6), with flagClothPx(zoom).width = max(24, 0.9 x zoom).
// These numbers are the criterion's, written out because browser specs can't import the app; tests/acceptance/m14/flag-frame.test.ts has a
// guard test that compares them with the app's FLAG_* constants and flagClothPx.
export const FLOOR_PX = 30;
export const CLOTH_M = 0.9;
export const GAP_PX = 6;
export const MIN_CLOTH_PX = 24;

export const clothWidth = (zoom: number): number => Math.max(MIN_CLOTH_PX, CLOTH_M * zoom);
export const flagRoom = (zoom: number): number => Math.max(FLOOR_PX, clothWidth(zoom) + GAP_PX);
