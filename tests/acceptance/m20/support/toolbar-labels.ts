// The words on the controls that the game's texts send you to (AC-M20-25). Shared by the logic and the browser tests; imports nothing.

/** A toolbar button's words, by test ID: the ones that don't change with the state. */
export const TOOLBAR_LABELS: Record<string, string> = {
  'levels-button': 'Levels',
  undo: 'Undo',
  redo: 'Redo',
  'clear-design': 'Clear',
  'fit-view': 'Fit view',
  'grid-size': 'Grid 0.5 m',
  'analysis-toggle': 'Force Analysis',
  'hint-button': 'Hint (4 left)',
  'test-speed': 'Speed: Normal',
  'test-start': 'Test',
  'tool-build': 'Build',
  'tool-select': 'Select',
  'tool-erase': 'Erase',
  'material-road': 'Road',
  'material-wood': 'Wood',
  'material-steel': 'Steel',
  'material-cable': 'Cable',
  'lay-road': 'Lay road',
  'mirror-toggle': 'Mirror',
  'cancel-placement': 'Cancel',
};

/** The toolbar's words, then the ones on the result panel, then the one key a text names. */
export const NAMED_CONTROLS: readonly string[] = [...Object.values(TOOLBAR_LABELS), 'Back to build', 'Explain', 'Next level', 'Esc'];
