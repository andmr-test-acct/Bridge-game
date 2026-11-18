import { describe, expect, it } from 'vitest';
import { backingSize } from '../../../src/render/canvas-size';

describe('backingSize', () => {
  it('scales CSS size by the device pixel ratio and rounds', () => {
    expect(backingSize(800, 500, 2)).toEqual({ width: 1600, height: 1000 });
    expect(backingSize(1023.5, 700.2, 1.5)).toEqual({ width: 1535, height: 1050 });
  });

  it('never returns less than 1 pixel', () => {
    expect(backingSize(0, 0, 1)).toEqual({ width: 1, height: 1 });
  });

  it('treats an invalid ratio as 1', () => {
    expect(backingSize(100, 50, 0)).toEqual({ width: 100, height: 50 });
    expect(backingSize(100, 50, Number.NaN)).toEqual({ width: 100, height: 50 });
  });
});
