"""Give Vercel's Preview environment the picnic-rsvp-dev secret key. Never prints it.

Run from anywhere:  python3 scripts/set-preview-key.py
Needs: supabase login, vercel login, and this folder linked with `vercel link`.
"""
import json, pathlib, subprocess, sys

DEV_REF = "ioyybhacmvmnpiildnhm"  # picnic-rsvp-dev (not secret)
ROOT = pathlib.Path(__file__).resolve().parent.parent

def run(command, **options):
    return subprocess.run(command, cwd=ROOT, capture_output=True, text=True, **options)

# Command output can hold keys, so it is only shown after the key is removed.
result = run(["supabase", "projects", "api-keys", f"--remote={DEV_REF}", "--reveal", "--output-format", "json"],
             stdin=subprocess.DEVNULL)
try:
    secret = next(k["api_key"] for k in json.loads(result.stdout)["keys"] if k["type"] == "secret")
    assert secret.startswith("sb_secret_") and secret.isascii() and secret.replace("_", "").replace("-", "").isalnum()
except Exception:
    sys.exit("Couldn't get the dev secret key; Vercel was not changed. Try: supabase login")

# The key goes in through standard input, so it never appears in a command line.
result = run(["vercel", "env", "add", "SUPABASE_SECRET_KEY", "--environment", "preview",
              "--sensitive", "--force", "--yes"], input=secret)
if result.returncode != 0:
    sys.exit("Vercel didn't accept it:\n" + (result.stdout + result.stderr).replace(secret, "[hidden]"))
print("Done: Vercel Preview now has the picnic-rsvp-dev secret key.")
