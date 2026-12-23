#!/usr/bin/env node
// Bandz On Tour — light stdio → Streamable HTTP MCP bridge.
// Zero dependencies; Node >= 18 (global fetch).
//
// Env:
//   BANDZ_MCP_URL      default https://app.bandzontour.com/mcp
//   BANDZ_API_KEY      band-scoped bz_… API key (or)
//   BANDZ_OAUTH_TOKEN  bzo_… OAuth 2.1 access token
//
// Usage: npx -y @bandzontour/mcp   (stdin/stdout JSON-RPC, line-delimited)

const URL = process.env.BANDZ_MCP_URL || 'https://app.bandzontour.com/mcp';
const TOKEN = process.env.BANDZ_OAUTH_TOKEN || process.env.BANDZ_API_KEY || '';

if (!TOKEN) {
  process.stderr.write(
    [
      'Bandz MCP bridge — no token configured.',
      '',
      'Set one of these environment variables:',
      '  BANDZ_API_KEY      a band-scoped API key (bz_…) from /manager-onboarding',
      '  BANDZ_OAUTH_TOKEN  an OAuth 2.1 access token (bzo_…)',
      '',
      'Optional:',
      `  BANDZ_MCP_URL      MCP endpoint (default: ${URL})`,
      '',
      'Or skip this bridge entirely and connect to the remote endpoint directly:',
      '  https://app.bandzontour.com/mcp (OAuth 2.1 one-click sign-in)',
      '',
    ].join('\n'),
  );
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  Accept: 'application/json, text/event-stream',
  Authorization: `Bearer ${TOKEN}`,
};

let sessionId = null;
let protocolVersion = null;

function parseSse(text) {
  // Streamable HTTP responses may be SSE (`event: message` / `data: {...}`).
  const messages = [];
  for (const block of text.split(/\r?\n\r?\n/)) {
    const dataLines = block
      .split(/\r?\n/)
      .filter((l) => l.startsWith('data:'))
      .map((l) => l.slice(5).trim());
    if (!dataLines.length) continue;
    const payload = dataLines.join('\n');
    try {
      messages.push(JSON.parse(payload));
    } catch {
      /* ignore keep-alives / non-JSON */
    }
  }
  return messages;
}

async function forward(msg) {
  const reqHeaders = { ...headers };
  if (sessionId) reqHeaders['Mcp-Session-Id'] = sessionId;
  if (protocolVersion) reqHeaders['MCP-Protocol-Version'] = protocolVersion;

  let res;
  try {
    res = await fetch(URL, { method: 'POST', headers: reqHeaders, body: JSON.stringify(msg) });
  } catch (e) {
    process.stdout.write(JSON.stringify({
      jsonrpc: '2.0',
      id: msg.id ?? null,
      error: { code: -32000, message: `Cannot reach Bandz MCP endpoint ${URL}: ${e.message}` },
    }) + '\n');
    return;
  }

  const sid = res.headers.get('mcp-session-id');
  if (sid) sessionId = sid;

  if (res.status === 401 || res.status === 403) {
    const body = await res.text();
    process.stderr.write(
      `Bandz MCP refused the request (${res.status}). Check BANDZ_API_KEY / BANDZ_OAUTH_TOKEN. ${body.slice(0, 200)}\n`,
    );
    if (msg.id !== undefined) {
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id: msg.id,
        error: { code: -32001, message: `Bandz MCP unauthorized (${res.status})` },
      }) + '\n');
    }
    return;
  }

  if (res.status === 202 || res.status === 204) return; // notification accepted

  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!text.trim()) return;

  let messages = [];
  if (contentType.includes('text/event-stream')) {
    messages = parseSse(text);
  } else {
    try {
      const parsed = JSON.parse(text);
      messages = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      process.stderr.write(`Unexpected non-JSON MCP response: ${text.slice(0, 200)}\n`);
    }
  }

  for (const m of messages) {
    if (msg.method === 'initialize' && m.result && m.result.protocolVersion) {
      protocolVersion = m.result.protocolVersion;
    }
    process.stdout.write(JSON.stringify(m) + '\n');
  }
}

// Serialize requests so responses stay ordered on stdout.
let queue = Promise.resolve();
let buffer = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      process.stderr.write('Ignoring non-JSON line on stdin\n');
      continue;
    }
    const batch = Array.isArray(msg) ? msg : [msg];
    for (const one of batch) {
      queue = queue.then(() => forward(one));
    }
  }
});

process.stdin.on('end', () => {
  queue.finally(() => process.exit(0));
});
