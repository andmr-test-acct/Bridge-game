// The whole design stays here. Simulation damage never reaches the editor or the store.
import { designKey, type Design } from '../core/design';
import { DEFAULT_LEVEL, type LevelSpec } from '../core/level';
import type { VehicleChoice } from '../core/vehicles';
import type { SandboxStore } from './store';
import starter from './starter-bridge.json';

export interface DisasterBridge {
  name: string;
  packId: string;
  level: LevelSpec;
  design: Design;
  vehicle?: VehicleChoice;
  saveId?: string;
  starter?: boolean;
}

export function starterBridge(): DisasterBridge {
  return { name: 'Starter bridge', packId: 'sandbox', level: DEFAULT_LEVEL, design: starter as Design, starter: true };
}

export function savedBridge(store: SandboxStore, id: string): DisasterBridge | undefined {
  const opened = store.open(id);
  if (!opened.ok) return;
  const { name, level, design, vehicle, source } = opened;
  return { name, level: { ...level, id: source.levelId }, design, vehicle, packId: source.packId, saveId: id };
}

export class DisasterCopy {
  bridge: DisasterBridge;
  private original: string;

  constructor(bridge: DisasterBridge) {
    this.bridge = { ...bridge, design: structuredClone(bridge.design) };
    this.original = this.key;
  }

  private get key(): string {
    return JSON.stringify([designKey(this.bridge.design), this.bridge.vehicle]);
  }

  get edited(): boolean {
    return this.key !== this.original;
  }

  save(store: SandboxStore, name: string) {
    const result = store.create({ ...this.bridge, name, start: 'last' }, true);
    if (result.ok) {
      this.bridge.saveId = result.id;
      this.bridge.name = name.trim();
      this.original = this.key;
    }
    return result;
  }

  update(store: SandboxStore | null, design: Design, vehicle?: VehicleChoice): string {
    const bridge = this.bridge;
    bridge.design = design;
    bridge.vehicle = vehicle;
    if (!bridge.saveId || !store || !this.edited) return '';
    const result = store.edit(bridge.saveId, design, vehicle);
    if (!result.ok) return result.reason;
    this.original = this.key;
    return '';
  }
}
