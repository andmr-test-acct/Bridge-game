// Guard (b), Node half (docs/ideas/same-physics-spec.md): the simulation's frames match the stored fingerprints, which
// the browser half (tests/determinism, Chromium and WebKit) checks against too. Node is where the optimiser calibrates.
// A deliberate physics change moves them: rewrite with BRIDGE_WRITE_HASHES=1, say why in the file's note, and check
// that the browsers agree (npm run test:determinism).
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hashAll } from '../../support/determinism';
import { determinismCases, HASHES_FILE, readHashes, type HashesFile } from '../../support/determinism-cases';

describe('the same physics everywhere: stored frame fingerprints', () => {
  // About 1 s plain, about 8 s under coverage (CI's test:coverage): allow a minute.
  it('Node gives the stored fingerprint for every run', { timeout: 60_000 }, () => {
    const runs = hashAll(determinismCases());
    if (process.env.BRIDGE_WRITE_HASHES === '1') {
      const out: HashesFile = { note: process.env.BRIDGE_HASHES_NOTE ?? 'Written by BRIDGE_WRITE_HASHES=1.', runs };
      fs.writeFileSync(HASHES_FILE, `${JSON.stringify(out, null, 1)}\n`);
    }
    expect(runs).toEqual(readHashes().runs);
  });
});
