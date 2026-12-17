#!/usr/bin/env node
import readline from 'node:readline';
import { handleMcpRequest } from './mcp_core.mjs';

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let queue = Promise.resolve();

async function processLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const resp = await handleMcpRequest(req);
  if (resp !== null) {
    process.stdout.write(JSON.stringify(resp) + '\n');
  }
}

rl.on('line', (line) => {
  queue = queue.then(() => processLine(line));
});
