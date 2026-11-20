// The current level with its editor, builder state and Force Analysis view.
// DOM-free; the app wires it to the canvas, input and toolbar.
import { Editor } from './core/editor';
import { DEFAULT_LEVEL, sceneOf, type LevelSpec } from './core/level';
import type { Scene } from './core/scene';
import { AnalysisView } from './ui/analysis-view';
import { Builder } from './ui/builder';
import { TestSession } from './ui/test-session';

export class Game {
  level: LevelSpec;
  editor: Editor;
  builder: Builder;
  /** Survives level changes, keeping its open state and load case. */
  readonly analysis: AnalysisView;
  /** The Test run, or null while building. */
  test: TestSession | null = null;
  private readonly listeners = new Set<(kind: 'change' | 'level') => void>();
  private unsubscribe: (() => void)[] = [];

  constructor(level: LevelSpec = DEFAULT_LEVEL) {
    this.level = level;
    this.editor = new Editor(level);
    this.builder = new Builder(this.editor);
    this.analysis = new AnalysisView(this);
    this.analysis.subscribe(() => this.emit('change'));
    this.wire();
  }

  get scene(): Scene {
    return sceneOf(this.level);
  }

  /** Replace the level; clears the design, history and builder state. */
  loadLevel(level: LevelSpec): void {
    this.test = null;
    for (const off of this.unsubscribe) off();
    this.level = level;
    this.editor = new Editor(level);
    this.builder = new Builder(this.editor);
    this.wire();
    this.analysis.invalidate();
    this.emit('level');
  }

  /** Start Test mode on the current design (the design itself is never changed). */
  startTest(): void {
    if (this.test) return;
    this.builder.cancel();
    this.analysis.setOpen(false);
    this.test = new TestSession(this.level, this.editor.design);
    this.emit('change');
  }

  /** Back to Build mode, with the design exactly as it was. */
  resetTest(): void {
    if (!this.test) return;
    this.test = null;
    this.emit('change');
  }

  /** Called with 'level' after loadLevel, and 'change' after any edit or UI-state change. */
  subscribe(fn: (kind: 'change' | 'level') => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private wire(): void {
    this.unsubscribe = [
      this.editor.subscribe(() => {
        this.analysis.invalidate();
        this.emit('change');
      }),
      this.builder.subscribe(() => this.emit('change')),
    ];
  }

  private emit(kind: 'change' | 'level'): void {
    for (const fn of this.listeners) fn(kind);
  }
}
