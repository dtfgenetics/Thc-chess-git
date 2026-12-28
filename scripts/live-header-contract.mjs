import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const client = path.join(root, 'client');
const next = path.join(client, 'node_modules', 'next', 'dist', 'bin', 'next');
const markers = [
  'data-dtf-shell="header-v6"',
  'data-dtf-sitewide-header="canonical-eight-v1"',
  ...['Home', 'Seeds', 'Learn', 'Courses', 'Diagnostic', 'Games', 'Community', 'Shop']
    .map((label) => `>${label}</a>`)
];

async function unusedPort() {
  const server = net.createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

function run(command, args, options) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    let output = '';
    child.stdout.on('data', (data) => { output += data; });
    child.stderr.on('data', (data) => { output += data; });
    child.once('error', reject);
    child.once('close', (code) => resolve({ code, output }));
  });
}

const port = await unusedPort();
const nextServer = spawn(process.execPath, [next, 'start', '-H', '127.0.0.1', '-p', String(port)], {
  cwd: client,
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverOutput = '';
nextServer.stdout.on('data', (data) => { serverOutput += data; });
nextServer.stderr.on('data', (data) => { serverOutput += data; });
let fixture;
let mock;
try {
  const frontend = `http://127.0.0.1:${port}/`;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (nextServer.exitCode !== null) throw new Error(`Next.js exited early:\n${serverOutput}`);
    try {
      const response = await fetch(frontend);
      if (response.ok) {
        fixture = await response.text();
        break;
      }
    } catch {
      // The production server is still starting.
    }
    await delay(250);
  }
  assert.ok(fixture, `Next.js did not become ready:\n${serverOutput}`);
  assert.match(fixture, /Kush Kings Chess/i);

  const workflow = await readFile(path.join(root, '.github/workflows/deploy-production.yml'), 'utf8');
  for (const marker of markers) {
    assert.ok(fixture.includes(marker), `Rendered frontend missing ${marker}`);
    assert.ok(workflow.includes(`grep -Fq '${marker}' "$body"`), `Deploy verification missing ${marker}`);
  }
  assert.ok(!workflow.includes('canonical-five-v1'), 'Deploy verification still expects the old header');

  let currentHtml = fixture;
  mock = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (url.pathname === '/health') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ status: 'ok', app: 'Kush Kings Chess' }));
    } else if (url.pathname === '/socket.io/') {
      response.writeHead(200, { 'content-type': 'text/plain' });
      response.end('0' + JSON.stringify({ sid: 'fixture-session', upgrades: [] }));
    } else {
      response.writeHead(200, { 'content-type': 'text/html' });
      response.end(currentHtml);
    }
  });
  mock.listen(0, '127.0.0.1');
  await once(mock, 'listening');
  const base = `http://127.0.0.1:${mock.address().port}`;
  const env = {
    ...process.env,
    KUSH_FRONTEND_URL: `${base}/frontend`,
    KUSH_DTF_PROXY_URL: `${base}/proxy`,
    KUSH_API_URL: base
  };
  const check = () => run(process.execPath, ['scripts/check-live.mjs'], { cwd: root, env });

  const valid = await check();
  assert.equal(valid.code, 0, `Current rendered header should pass:\n${valid.output}`);
  for (const marker of markers) {
    currentHtml = fixture.replaceAll(marker, marker === markers[1] ? 'data-dtf-sitewide-header="canonical-five-v1"' : 'removed-marker');
    const invalid = await check();
    assert.notEqual(invalid.code, 0, `Missing marker should fail: ${marker}`);
    assert.ok(invalid.output.includes(`missing V6 marker: ${marker}`), `Unexpected failure for ${marker}:\n${invalid.output}`);
  }
  console.log('Live header contract passed: rendered eight-link frontend matches both release checks; stale and missing markers are rejected.');
} finally {
  if (mock) await new Promise((resolve) => mock.close(resolve));
  nextServer.kill('SIGTERM');
  await Promise.race([once(nextServer, 'exit').catch(() => {}), delay(5000)]);
  if (nextServer.exitCode === null) nextServer.kill('SIGKILL');
}
