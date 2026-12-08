"""Print the episode board so every session starts from the pipeline state, not from scratch."""
import json
import os
from collections import Counter
from pathlib import Path

reg = Path(os.environ.get("CLAUDE_PROJECT_DIR", ".")) / "stories" / "registry.json"
if not reg.exists():
    raise SystemExit(0)
eps = json.loads(reg.read_text(encoding="utf-8")).get("episodes", [])
counts = Counter(e.get("status", "?") for e in eps)
active = [e for e in eps if e.get("status") not in ("pitched", "measured")]
lines = ["Toothless board: " + ", ".join(f"{k} {v}" for k, v in counts.items())]
for e in active[:12]:
    lines.append(f"- {e['id']} [{e.get('status')}] {e.get('title', '')}")
lines.append("Use the toothless skill; continue episodes from their status.")
print(json.dumps({"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": "\n".join(lines)}}, ensure_ascii=False))
