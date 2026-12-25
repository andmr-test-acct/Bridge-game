// M23's new Help: the single file stays small (AC-M23-38). No page is opened.
//
// Revised 2026-12-25 (Help me fix it; the user agreed): only the overall limit (AC-M14-27). Help was 1,877 of its 3,000 bytes over 445,624 when it was
// finished (claude/bridge-help, 4960924); Help me fix it, built on it, has a limit of its own (size-help-me-fix.spec.ts).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-38: bridge-game.html, with the new Help and its demo in it, is within the overall limit', () => {
  expectWithinSizeLimit(['help-play-', 'Your first bridge']);
});
