# OpenClaw Dashboard — Spec

## Overview
A single-page web dashboard for monitoring and steering all OpenClaw agent activity in real-time.

## Tech Stack
- **Single HTML file** with embedded CSS + JS (no build step)
- Tailwind CSS via CDN
- Vanilla JS (no framework)
- Dark theme (match OpenClaw aesthetic)

## API
The OpenClaw gateway runs at `http://<host>:18789` with token auth.

### Authentication
- Bearer token via `Authorization: Bearer <token>`
- Dashboard should prompt for host + token on first load, store in localStorage

### Endpoints Used
All via `POST /tools/invoke` with JSON body:

```json
{"tool": "<tool_name>", "args": {<tool_args>}}
```

#### Available Tools:
1. **`sessions_list`** — List all active sessions
   - Args: `{"activeMinutes": 60, "messageLimit": 3}` (adjustable)
   - Returns: sessions with key, kind, channel, model, totalTokens, messages, etc.

2. **`session_status`** — Get status card for a session
   - Args: `{"sessionKey": "<key>"}`
   - Returns: model, usage, cost, time

3. **`sessions_history`** — Get message history
   - Args: `{"sessionKey": "<key>", "limit": 20, "includeTools": true}`
   - Returns: message array with role, content, timestamps

4. **`sessions_send`** — Send a message to steer a session
   - Args: `{"sessionKey": "<key>", "message": "<text>"}`

## UI Layout

### Header
- OpenClaw logo/name + "Dashboard" 
- Connection status indicator (green/red dot)
- Auto-refresh toggle + interval selector (5s / 10s / 30s / manual)
- Settings gear (host/token config)

### Main Grid
Three-column layout on desktop, stacks on mobile:

#### Left Panel — Agent Roster
- List of all configured agents (main, scout, analyst, forge, reviewer, warden, scribe)
- Each shows: emoji + name, model, status (active/idle)
- Click to filter center panel

#### Center Panel — Active Sessions
- Card for each active session showing:
  - Session key (shortened/readable)
  - Agent ID + emoji
  - Channel + chat type (dm/group)
  - Model currently in use
  - Token usage (input/output/total)
  - Cost (if available)
  - Last activity timestamp (relative: "2m ago")
  - Last 2-3 messages preview (truncated)
  - Status badge: running / idle / error
- Cards sorted by most recently active
- Empty state: "No active sessions"

#### Right Panel — Session Detail (appears on card click)
- Full message history (scrollable)
- Messages formatted: user (blue), assistant (green), system (gray), tool calls (orange)
- Tool calls collapsible (show name + truncated args)
- **Steer input** at bottom: text field + send button
  - Sends via `sessions_send` to the selected session
- Session metadata: full key, model, tokens, cost, uptime

### Footer
- Gateway info: host, port, version
- Last refresh timestamp
- Total active sessions count

## Behavior
- Auto-polls `sessions_list` at configured interval
- Shows loading spinner during refresh
- Preserves selected session across refreshes
- Toast notifications for errors (auth failure, connection lost)
- Responsive: works on tablet/phone for quick checks

## Color Scheme (Dark)
- Background: #0d1117 (GitHub dark)
- Cards: #161b22
- Borders: #30363d
- Text: #c9d1d9
- Accent: #58a6ff (blue)
- Success: #3fb950 (green)
- Warning: #d29922 (yellow)
- Error: #f85149 (red)
- Agent emojis as visual anchors

## Nice-to-haves (v2)
- WebSocket live streaming (instead of polling)
- Cost tracking over time (graph)
- Session timeline visualization
- Filter by channel (discord/telegram)
- Dark/light mode toggle
