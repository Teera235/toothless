"""PreToolUse guard for Bash: block committing secrets and pushing render outputs."""
import json
import re
import sys

cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
rules = [
    (r"git\s+add\s+.*(\.env(?![\w.-]*example)\b|credentials|\.pem\b|token)", "Refusing to stage a secrets-like file (.env, credentials, token, .pem)."),
    (r"git\s+add\s+(-f|--force)\b.*(out/|\.mp4)", "Render outputs (out/, *.mp4) stay out of git."),
    (r"(AZURE_SPEECH_KEY|GEMINI_API_KEY|ELEVENLABS_API_KEY)=\S{8,}", "Don't put API keys on the command line; use .env / environment."),
]
for pat, msg in rules:
    if re.search(pat, cmd):
        print(msg, file=sys.stderr)
        sys.exit(2)
