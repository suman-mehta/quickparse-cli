#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { URL } from 'node:url';
import { exit } from 'node:process';
import { argv } from 'node:process';

async function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const lib = url.protocol === 'https:' ? httpsRequest : httpRequest;
    const req = lib(url, (res) => {
      if (res.statusCode && res.statusCode >= 400) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let data = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
    req.end();
  });
}

function parseJSON(text) {
  return JSON.parse(text);
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?
/);
  const headers = lines.shift().split(',');
  return lines.map((line) => {
    const values = line.split(',');
    const obj = {};
    headers.forEach((h, i) => (obj[h.trim()] = values[i]?.trim()));
    return obj;
  });
}

function parseHTML(text) {
  const matches = [...text.matchAll(/<title>(.*?)<\/title>/gi)];
  return matches.map((m) => ({ title: m[1] }));
}

function autoDetect(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return parseJSON(trimmed);
  if (trimmed.includes(',')) return parseCSV(trimmed);
  if (trimmed.includes('<')) return parseHTML(trimmed);
  return trimmed;
}

async function main() {
  const args = argv.slice(2);
  let inputPath = null;
  let outputPath = null;
  let url = null;
  let forceFormat = null;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-i' && i + 1 < args.length) {
      inputPath = args[++i];
    } else if (a === '-o' && i + 1 < args.length) {
      outputPath = args[++i];
    } else if (a === '-u' && i + 1 < args.length) {
      url = new URL(args[++i]);
    } else if (a === '-f' && i + 1 < args.length) {
      forceFormat = args[++i].toLowerCase();
    } else {
      if (!inputPath) inputPath = a;
    }
  }

  let rawData = '';
  if (url) {
    rawData = await fetchUrl(url);
  } else if (inputPath) {
    rawData = await readFile(inputPath, 'utf8');
  } else {
    const rl = createInterface({ input: process.stdin, terminal: false });
    for await (const line of rl) rawData += line + '
';
  }

  let parsed;
  if (forceFormat === 'json') parsed = parseJSON(rawData);
  else if (forceFormat === 'csv') parsed = parseCSV(rawData);
  else if (forceFormat === 'html') parsed = parseHTML(rawData);
  else parsed = autoDetect(rawData);

  const output = JSON.stringify(parsed, null, 2);

  if (outputPath) {
    await writeFile(outputPath, output, 'utf8');
  } else {
    process.stdout.write(output + '
');
  }

  exit(0);
}

main().catch((err) => {
  console.error('Error:', err.message);
  exit(1);
});