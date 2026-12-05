import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, readFile, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const cliPath = resolve(fileURLToPath(import.meta.url), '..', '..', 'src', 'index.js');

test('parses JSON from stdin and outputs pretty JSON', async (t) => {
  const input = JSON.stringify({ a: 1, b: 2 });
  const proc = spawn('node', [cliPath], { stdio: ['pipe', 'pipe', 'inherit'] });
  proc.stdin.write(input);
  proc.stdin.end();

  let output = '';
  for await (const chunk of proc.stdout) output += chunk.toString();

  const result = JSON.parse(output);
  assert.deepEqual(result, { a: 1, b: 2 });
});

test('fetches remote CSV and writes to file', async (t) => {
  const csv = 'name,age
Alice,30
Bob,25';
  const server = spawn('node', ['-e', `
    const { createServer } = require('node:http');
    const server = createServer((req, res) => {
      res.writeHead(200, {'Content-Type':'text/csv'});
      res.end(`${csv}`);
    });
    server.listen(0, () => console.log(server.address().port));
  `], { stdio: ['ignore', 'pipe', 'inherit'] });

  let port = '';
  for await (const chunk of server.stdout) {
    port += chunk.toString();
    if (port.trim()) break;
  }
  const url = `http://127.0.0.1:${port.trim()}`;

  const outFile = resolve(t.testContext?.tmpdir ?? '.', 'out.json');
  await new Promise((r) => setTimeout(r, 100)); // give server a moment

  const proc = spawn('node', [cliPath, '-u', url, '-o', outFile], { stdio: ['ignore', 'ignore', 'inherit'] });
  await new Promise((resolveProc) => proc.on('exit', resolveProc));

  const content = await readFile(outFile, 'utf8');
  const parsed = JSON.parse(content);
  assert.deepEqual(parsed, [
    { name: 'Alice', age: '30' },
    { name: 'Bob', age: '25' }
  ]);

  await rm(outFile);
  server.kill();
});