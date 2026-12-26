import { expect, type Page } from '@playwright/test';
import type { DrawnVehicle } from '../../support/hook-m14b';

export const truck = 'monster-truck';
export async function pick(page: Page) {
  const picker = page.getByTestId('vehicle-picker');
  const options = await picker.locator('option').evaluateAll(nodes => nodes.map(n => [(n as HTMLOptionElement).value, n.textContent]));
  expect(options.slice(2, 4), 'Heavy truck followed by Monster truck').toEqual([
    ['heavy-truck', 'Heavy truck (7.2 t)'], [truck, expect.stringMatching(/^(?:Monster truck|M\. Truck) \(8\.2 t\)$/)],
  ]);
  await picker.selectOption(truck);
}
export function inView(v: DrawnVehicle, left: number, top: number, right: number, bottom: number) {
  const inside = ({ x, y }: { x: number; y: number }, r = 0) => {
    expect(x - r).toBeGreaterThanOrEqual(left - 0.5);
    expect(x + r).toBeLessThanOrEqual(right + 0.5);
    expect(y - r).toBeGreaterThanOrEqual(top - 0.5);
    expect(y + r).toBeLessThanOrEqual(bottom + 0.5);
  };
  for (const p of v.box) inside(p);
  for (const w of v.wheels) inside(w.centre, w.radius);
}
