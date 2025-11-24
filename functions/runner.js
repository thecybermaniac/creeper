#!/usr/bin/env node
// runner.js
// Usage: node runner.js <functionId> (reads JSON from stdin)

import https from 'https';
import http from 'http';
import { stdin, stdout, exit } from 'process';
import { fileURLToPath } from 'url';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// Read function ID from command-line
const functionId = process.argv[2];
if (!functionId) {
  stdout.write(JSON.stringify({ error: 'Missing function ID' }));
  exit(2);
}

// Read all stdin JSON payload
const input = await new Promise((resolve) => {
  let data = '';
  stdin.on('data', (chunk) => (data += chunk));
  stdin.on('end', () => resolve(data));
  stdin.resume();
});
let payload;
try {
  payload = input ? JSON.parse(input) : {};
} catch (err) {
  stdout.write(JSON.stringify({ error: 'Invalid JSON input', details: err.message }));
  exit(2);
}

// Fetch the latest deployed file URL from backend
async function fetchDeployedFileUrl(functionId) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://127.0.0.1:8000/api/functions/${functionId}/latest-file`, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (!json.url) return reject(new Error('No URL returned'));
          resolve(json.url);
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
  });
}

// Download JS file locally
async function downloadFile(url, localPath) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to download: ${res.statusCode}`));
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        try {
          writeFileSync(localPath, Buffer.concat(chunks));
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  const localFile = join(tmpdir(), `${functionId}.js`);

  try {
    const fileUrl = await fetchDeployedFileUrl(functionId);
    await downloadFile(fileUrl, localFile);

    // Import the downloaded module
    const mod = await import(`file://${localFile}?update=${Date.now()}`);
    const handler = mod.handler || mod.default || mod;

    if (typeof handler !== 'function') {
      stdout.write(JSON.stringify({ error: 'No handler exported from function module' }));
      unlinkSync(localFile);
      exit(1);
    }

    try {
      const req = { json: async () => payload };
      const result = await handler(req);
      stdout.write(JSON.stringify({ result }));
    } catch (userErr) {
      stdout.write(JSON.stringify({
        error: 'Function execution error',
        details: userErr.stack || userErr.message || String(userErr)
      }));
    }

  } catch (err) {
    stdout.write(JSON.stringify({
      error: 'Runner error',
      details: err.stack || err.message || String(err)
    }));
  } finally {
    try { unlinkSync(localFile); } catch {}
  }

  exit(0);
}

await main();
