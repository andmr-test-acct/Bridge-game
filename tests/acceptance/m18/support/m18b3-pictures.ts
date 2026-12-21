// M18b3: the three drawings and `about` lines (tests/fixtures/m18/pictures-b3.json) and the shipped world levels' raw JSON.
// Node only; imports nothing from src/ (Playwright can't load src/levels JSON modules), so the browser spec can use it too.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';

export type Json = Record<string, unknown>;
export const PICTURE_IDS = ['stone-arch', 'stone-viaduct', 'railway-truss'] as const;
export type PictureId = (typeof PICTURE_IDS)[number];
export const proposed = (): Record<PictureId, { about: string; picture: string }> =>
  JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m18/pictures-b3.json'), 'utf8')) as Record<PictureId, { about: string; picture: string }>;

/** The raw JSON of every level file in src/levels/world/, by id. (The Railway truss arrives with M18b2.) */
export function shippedWorldRaw(): Record<string, Json> {
  const dir = path.join(REPO_ROOT, 'src/levels/world');
  const out: Record<string, Json> = {};
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Json;
    out[String(raw.id)] = raw;
  }
  return out;
}
export const cardOfRaw = (raw: Json | undefined) => (raw?.card ?? {}) as { name?: string; year?: string; span?: string; about?: string; picture?: string };
export const bytes = (s: string) => Buffer.byteLength(s, 'utf8');
