# OpenClaw Dashboard

A real-time web dashboard for monitoring and steering [OpenClaw](https://github.com/openclaw/openclaw) agent activity.

![Dashboard Screenshot](https://img.shields.io/badge/status-alpha-yellow)

## Features

- **Agent Roster** — See all configured agents with status indicators
- **Active Sessions** — Live view of all running sessions with token counts and message previews
- **Session Detail** — Full message history with collapsible tool calls
- **Steer** — Send messages to any session directly from the dashboard
- **Auto-refresh** — Configurable polling (5s / 10s / 30s / manual)
- **Dark theme** — Tailored for the OpenClaw aesthetic

## Quick Start

```bash
# Clone
git clone https://github.com/Sage-PAI/openclaw-dashboard.git
cd openclaw-dashboard

# Run (requires Node.js)
node server.mjs
```

Open `http://localhost:8080` in your browser.

On first load, enter your OpenClaw gateway bearer token. The host field can be left empty if the dashboard is running on the same machine as the gateway (it proxies to `localhost:18789`).

## Architecture

- **`index.html`** — Single-file dashboard (Tailwind CSS + vanilla JS, no build step)
- **`server.mjs`** — Lightweight Node.js proxy server that:
  - Serves static files
  - Proxies `/api/*` requests to the OpenClaw gateway (avoids CORS issues)

## API

The dashboard uses the OpenClaw gateway's `/tools/invoke` endpoint to call:

- `sessions_list` — List active sessions
- `session_status` — Get session status card
- `sessions_history` — Fetch message history
- `sessions_send` — Steer sessions (send messages)

## Configuration

### Gateway Setup

Ensure `sessions_send` is allowed over HTTP in your OpenClaw config:

```json
{
  "gateway": {
    "tools": {
      "allow": ["sessions_send"]
    }
  }
}
```

### Environment

The proxy server defaults to `http://127.0.0.1:18789` for the gateway. Edit `server.mjs` to change.

## License

MIT
