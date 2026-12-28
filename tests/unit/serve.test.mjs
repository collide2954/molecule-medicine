import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { start } from '../../scripts/serve.mjs';

let server;
let base;

before(async () => {
  server = await start();
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server?.close();
});

test('the server reads the page, the snapshot and a path that is not there', async () => {
  assert.equal((await fetch(`${base}/`)).status, 200);
  const snapshot = await fetch(`${base}/snapshot.json`);
  assert.equal(snapshot.headers.get('content-type'), 'application/json');
  assert.ok((await snapshot.json()).generated);
  assert.equal((await fetch(`${base}/nowhere.js`)).status, 404);
});

test('a malformed path answers 404 and leaves the server running', async () => {
  assert.equal((await fetch(`${base}/%E0%A4%A`)).status, 404);
  assert.equal((await fetch(`${base}/index.html`)).status, 200);
});
