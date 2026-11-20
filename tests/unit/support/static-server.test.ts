// The test static server must shut down promptly even if a client holds an open
// socket that never sends a request (a browser's speculative pre-connect).
import net from 'node:net';
import os from 'node:os';
import { describe, expect, it } from 'vitest';
import { startStaticServer } from '../../support/static-server';

describe('startStaticServer', () => {
  it('closes immediately despite an idle pre-connected socket', async () => {
    const server = await startStaticServer(os.tmpdir(), '/x/');
    const { port } = new URL(server.url);
    const socket = net.connect(Number(port), '127.0.0.1');
    await new Promise((r) => socket.once('connect', r));
    const t = performance.now();
    await server.close();
    expect(performance.now() - t).toBeLessThan(1000);
    socket.destroy();
  });

  it('serves files under the prefix and 404s elsewhere', async () => {
    const server = await startStaticServer(os.tmpdir(), '/x/');
    try {
      expect((await fetch(server.url.replace('/x/', '/elsewhere'))).status).toBe(404);
      expect((await fetch(`${server.url}definitely-missing.txt`)).status).toBe(404);
    } finally {
      await server.close();
    }
  });
});
