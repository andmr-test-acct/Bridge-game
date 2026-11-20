// The current level with its editor, builder state and Force Analysis view.
// DOM-free; the app wires it to the canvas, input and toolbar.
import { Editor } from './core/editor';
import { DEFAULT_LEVEL, sceneOf, type LevelSpec } from './core/level';
import type { Scene } from './core/scene';
import { AnalysisView } from './ui/analysis-view';
import { Builder } from './ui/builder';

export class Game {
  level: LevelSpec;
  editor: Editor;
  builder: Builder;
  /** Survives level changes, keeping its open state and load case. */
  readonly analysis: AnalysisView;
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
    for (const off of this.unsubscribe) off();
    this.level = level;
    this.editor = new Editor(level);
    this.builder = new Builder(this.editor);
    this.wire();
    this.analysis.invalidate();
    this.emit('level');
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
