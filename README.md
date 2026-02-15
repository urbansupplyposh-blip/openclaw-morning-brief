# 🌅 OpenClaw Morning Brief

A smart morning brief generator that aggregates your daily essentials: weather, priorities, active projects, and agent status — all in one clean summary.

## Features

- 🌤️ **Weather Report** - Current conditions via wttr.in
- 🎯 **Daily Priorities** - Pulled from your memory files
- 📁 **Active Projects** - Tracked from your agent memory
- 🤖 **Agent Status** - Quick overview of your Belt team

## Quick Start

```bash
# Clone and run
git clone https://github.com/urbansupplyposh-blip/openclaw-morning-brief.git
cd openclaw-morning-brief
npm install
npm start
```

## OpenClaw Integration

Add to your `HEARTBEAT.md` or set up as a cron job:

```javascript
// Example OpenClaw cron job (runs at 8am daily)
{
  "name": "Morning Brief Generator",
  "schedule": { "kind": "cron", "expr": "0 8 * * *" },
  "payload": {
    "kind": "agentTurn",
    "message": "Run morning-brief.js and send the output to CEO via iMessage"
  }
}
```

## Output Formats

Set `OUTPUT_FORMAT` environment variable:
- `markdown` (default) - Formatted for reading
- `json` - Structured data for processing
- `text` - Plain text for quick scanning

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `MEMORY_DIR` | `./memory` | Path to daily memory files |
| `OUTPUT_FORMAT` | `markdown` | Output style |
| `OUTPUT_PATH` | `./brief.md` | Where to save the brief |

## Why This Exists

Inspired by [r/OpenClaw discussions](https://www.reddit.com/r/openclaw/) about real production automations — morning briefs are consistently one of the highest-value, lowest-friction OpenClaw setups you can run.

---

Built by the Belt Team 🦊📊📝⚙️
