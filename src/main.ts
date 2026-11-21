import './ui/styles.css';
import { startApp } from './app';
import { createTestHook, installTestHook } from './testing/test-hook';

const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="scene-canvas"]');
if (!canvas) throw new Error('Scene canvas not found');

const app = startApp(canvas, { ui: document.getElementById('ui'), gameLoop: true });

// Replaced at build time: true for `vite` (dev) and `--mode test`, false otherwise,
// so production builds tree-shake the hook away (AC-M2-14).
if (__BRIDGE_TEST_HOOK__) installTestHook(createTestHook(app));
