// functions/runner.js
// Usage: node runner.js /absolute/path/to/functions/dist/<slug>.js
// Expects JSON on stdin; writes JSON to stdout.

const fs = require('fs');
const path = require('path');

(async () => {
  try {
    const fnPath = process.argv[2];
    if (!fnPath) {
      console.error('Missing function file path');
      process.exit(2);
    }

    // Read all stdin
    const input = await new Promise((resolve) => {
      let data = '';
      process.stdin.on('data', (chunk) => (data += chunk));
      process.stdin.on('end', () => resolve(data));
      process.stdin.resume();
    });

    const payload = input ? JSON.parse(input) : {};

    // require the compiled function module
    const mod = require(fnPath);
    const handler = mod.handler || mod.default || mod;

    if (typeof handler !== 'function') {
      throw new Error('No handler exported from function module');
    }

    // Provide a simple request-like object with json() helper
    const req = {
      json: async () => payload,
    };

    const result = await handler(req);

    const out = JSON.stringify(result === undefined ? null : result);
    process.stdout.write(out);
    process.exit(0);
  } catch (err) {
    console.error('FUNCTION_RUNTIME_ERROR', err && err.stack ? err.stack : String(err));
    process.exit(1);
  }
})();