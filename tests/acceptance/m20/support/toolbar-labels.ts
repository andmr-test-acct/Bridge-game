// The words on the controls that the game's texts send you to (AC-M20-25). Shared by the logic and the browser tests; imports nothing.

/** A toolbar button's words, by test ID: the ones that don't change with the state. */
export const TOOLBAR_LABELS: Record<string, string> = {
  'levels-button': 'Levels',
  undo: 'Undo',
  redo: 'Redo',
  'clear-design': 'Clear',
  'grid-size': 'View grid 0.5 m', // Revised 2026-12-24 (the View button; the user agreed)
  'help-button': 'Help', // Revised 2026-12-25 (Help; the user agreed)
  'analysis-toggle': 'Force Analysis',
  'hint-button': 'Hint', // M23 revision (AC-M23-88): then "4 left"
  'test-speed': 'Normal', // M23 revision (AC-M23-78)
  'test-start': 'Test',
  'tool-build': 'Build',
  'tool-select': 'Select',
  'tool-erase': 'Erase',
  'material-road': 'Road', // M23 revision (AC-M23-80): then the price, on each material
  'material-wood': 'Wood',
  'material-steel': 'Steel',
  'material-cable': 'Cable',
  'lay-road': 'Lay road',
  'mirror-toggle': 'Mirror',
  'cancel-placement': 'Cancel',
};

/** The toolbar's words, then the ones on the result panel, then the one key a text names. */
export const NAMED_CONTROLS: readonly string[] = [...Object.values(TOOLBAR_LABELS), 'View', 'Hint', 'Fit view', 'Back to build', 'Help me fix it', 'Next level', 'Esc', 'Escape']; // M23 revision: "Escape", as the demo says it to a new player (AC-M23-21), and "Hint", whose button says how many are left (AC-M23-16)
