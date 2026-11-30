// A vitest setup file: after each test, give the event loop a turn.
//
// vitest's worker reports each test to the main process with a call that fails after 60 s ("Timeout calling
// onTaskUpdate"). Tests that run for many seconds without waiting for anything (the optimiser's) keep the worker from
// hearing the reply, so a file whose tests add up to about a minute fails with that error although every test passed.
// A turn of the loop after each test lets the replies in, so only one test's own time counts.
import { afterEach } from 'vitest';

afterEach(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
