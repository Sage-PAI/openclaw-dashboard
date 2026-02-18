# Dashboard Iteration — Fix Layout & Data Issues

## Context
The dashboard at `~/projects/openclaw-dashboard/index.html` is a single-file app (819 lines) that talks to the OpenClaw gateway via a Node proxy (`server.mjs`) on port 8080. The proxy forwards `/api/*` to `http://127.0.0.1:18789/*`.

## API Response Format (CRITICAL)
All `/tools/invoke` responses wrap results in:
```json
{
  "ok": true,
  "result": {
    "content": [{"type": "text", "text": "<JSON string>"}],
    "details": { /* structured data — USE THIS */ }
  }
}
```

The `unwrapResult()` function handles this. Make sure ALL API consumers use it.

### sessions_list response shape (from `result.details`):
```json
{
  "count": 1,
  "sessions": [{
    "key": "agent:main:main",           // THIS is the session key field — it's "key" not "sessionKey" in the list!
    "sessionKey": "agent:main:main",     // Also available
    "kind": "other",
    "channel": "discord",
    "displayName": "channel:147...",
    "updatedAt": 1771433754820,          // Unix timestamp in ms
    "sessionId": "uuid-here",
    "model": "claude-opus-4-6",
    "contextTokens": 256000,
    "totalTokens": 41230,
    "lastChannel": "discord",
    "messages": []                       // Preview messages (may be empty)
  }]
}
```

### sessions_history response shape (from `result.details`):
```json
{
  "sessionKey": "agent:main:main",
  "messages": [{
    "role": "assistant",                 // or "user", "toolResult", "system"
    "content": [                         // ARRAY of content blocks
      {"type": "thinking", "thinking": "..."}, // Skip these in display
      {"type": "text", "text": "..."},          // Show these
      {"type": "toolCall", "id": "...", "name": "exec", "arguments": {...}} // Tool calls
    ],
    "model": "moonshotai/kimi-k2.5",
    "timestamp": 1771434242244           // Unix timestamp in ms
  }, {
    "role": "toolResult",
    "toolCallId": "...",
    "toolName": "exec",
    "content": [{"type": "text", "text": "..."}],
    "timestamp": 1771434286770
  }],
  "truncated": false
}
```

### session_status response shape (from `result.details`):
```json
{
  "ok": true,
  "sessionKey": "agent:main:main",
  "statusText": "🦞 OpenClaw 2026.2.17 (4134875)\n🕒 Time: ...\n🧠 Model: anthropic/claude-opus-4-6 · 🔑 token ...\n🧮 Tokens: 234k in / 1.2k out\n📚 Context: 41k/256k (16%) · 🧹 Compactions: 0\n🧵 Session: agent:main:main • updated 1m ago\n⚙️ Runtime: direct · Think: off · elevated\n🪢 Queue: collect (depth 0)"
}
```

## Agent Roster (correct emojis & names)
```js
{ id: "main", emoji: "🌿", name: "Sage" },
{ id: "scout", emoji: "🔭", name: "Scout" },
{ id: "observer", emoji: "👁️", name: "Observer" },
{ id: "analyst", emoji: "🔬", name: "Analyst" },
{ id: "forge", emoji: "🔨", name: "Forge" },
{ id: "reviewer", emoji: "🧪", name: "Reviewer" },
{ id: "warden", emoji: "🛡️", name: "Warden" },
{ id: "scribe", emoji: "✒️", name: "Scribe" },
```

## Issues to Fix

### 1. Layout Issues
- The three panels should be in columns on desktop (>= 1024px). Verify the grid is `lg:grid-cols-12` with roster `lg:col-span-2`, sessions `lg:col-span-5`, detail `lg:col-span-5`.
- Agent roster panel should have a max-height and scroll on overflow so it doesn't push the page down.
- Session detail panel: the message history area should fill available height and scroll independently.
- On mobile, panels should stack cleanly.

### 2. Session Card Improvements
- Show `displayName` as a subtitle when available (shows what channel/chat the session is in).
- Format `updatedAt` properly (it's a Unix timestamp in ms, not ISO string).
- The session key `agent:main:main` is long — show a shorter readable version like "Sage · main" derived from the key parts.

### 3. Message History
- Tool results (`role: "toolResult"`) should be shown collapsed under the tool call they belong to, matched by `toolCallId`.
- User messages should show the text content clearly.
- Format timestamps as relative ("2m ago") or time ("10:05 AM").
- Long messages should be scrollable within their bubble, not expand the whole panel.

### 4. Status Card
- The statusText contains emoji line items — render it nicely with a monospace font and preserve line breaks.
- Parse out the version number for the footer.

### 5. Footer
- Show the gateway version parsed from statusText.
- Show the correct host (just "localhost:18789" since we proxy).

### 6. General Polish
- Tailwind CDN warning is fine for now (we can fix in v2).
- Add a simple favicon (inline SVG data URI) to avoid 404.
- Toast notifications should auto-dismiss smoothly.
- Loading state should be a subtle pulse on the refresh button, not a separate indicator that takes up header space.

## Tech Constraints
- Single HTML file, no build step.
- Tailwind CSS via CDN (fine for internal tool).
- Vanilla JS only.
- Dark theme with the ocBg/ocCard/ocBorder/ocText/ocAccent color scheme already defined.
- All API calls go through `/api/tools/invoke` (proxy handles routing).

## DO NOT
- Add any framework (React, Vue, etc.)
- Split into multiple files
- Change the server.mjs proxy
- Remove any existing functionality
