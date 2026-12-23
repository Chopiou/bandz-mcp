# @bandzontour/mcp — Bandz On Tour MCP

Connect any AI agent to **Bandz On Tour** (tour & production management for music bands) in one line. Tools cover shows, day sheets, technical riders, show formats, 3D stage plots, setlists, advancing, team, travel and finance.

- Remote MCP endpoint (recommended, OAuth 2.1 one-click): `https://app.bandzontour.com/mcp`
- Discovery: `https://app.bandzontour.com/llms.txt` · `https://app.bandzontour.com/.well-known/mcp.json` · `https://app.bandzontour.com/api/openapi.json`
- Try it read-only with the **Demo Band** — no account required.

## One-line setup per client

**Claude (Claude.ai / Claude Desktop)**
Settings → Connectors → Add custom connector → paste `https://app.bandzontour.com/mcp`. OAuth sign-in starts automatically.

**ChatGPT**
Settings → Connectors (Developer mode) → Add MCP server → `https://app.bandzontour.com/mcp`. For GPT Actions, import the OpenAPI spec at `https://app.bandzontour.com/api/openapi.json`.

**Gemini CLI / extensions**
```bash
gemini mcp add --transport http bandz https://app.bandzontour.com/mcp
```

**DeepSeek (Cline / Open WebUI / Cherry Studio)**
Add a Streamable HTTP MCP server at `https://app.bandzontour.com/mcp`, or a stdio server:
```bash
npx -y @bandzontour/mcp
```
with `BANDZ_API_KEY` (band-scoped `bz_…` key) or `BANDZ_OAUTH_TOKEN`.

**Cursor / VS Code / Windsurf**
Add a remote MCP server (Streamable HTTP) with URL `https://app.bandzontour.com/mcp`; the editor completes OAuth on first use.

**Hermes**
```yaml
mcp:
  servers:
    bandz:
      url: https://app.bandzontour.com/mcp
```
or stdio: `command: npx`, `args: ["-y", "@bandzontour/mcp"]` with `BANDZ_API_KEY`.

## First call

Ask your agent to call **`bandz_getting_started`** first.

## Environment variables (stdio bridge)

| Variable | Description |
|---|---|
| `BANDZ_API_KEY` | Band-scoped API key (`bz_…`) |
| `BANDZ_OAUTH_TOKEN` | OAuth 2.1 access token (`bzo_…`) |
| `BANDZ_MCP_URL` | Override endpoint (default `https://app.bandzontour.com/mcp`) |

License: MIT.
