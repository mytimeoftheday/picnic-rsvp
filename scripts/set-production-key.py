"""Give Vercel's Production environment a NEW picnic-rsvp secret key. Never prints it.

First create a secret key named "vercel_live" in the Supabase dashboard, then run:
    python3 scripts/set-production-key.py
Needs: supabase login, vercel login, and this folder linked with `vercel link`.
"""
import json, pathlib, subprocess, sys

PROD_REF = "evzgythvvikktfoncoeu"  # picnic-rsvp, production (not secret)
KEY_NAME = "vercel_live"
ROOT = pathlib.Path(__file__).resolve().parent.parent

def run(command, **options):
    return subprocess.run(command, cwd=ROOT, capture_output=True, text=True, **options)

# Command output can hold keys, so it is only shown after the key is removed.
result = run(["supabase", "projects", "api-keys", f"--remote={PROD_REF}", "--reveal", "--output-format", "json"],
             stdin=subprocess.DEVNULL)
try:
    keys = json.loads(result.stdout)["keys"]
except Exception:
    sys.exit("Couldn't read the keys from Supabase; Vercel was not changed. Try: supabase login")
secret = next((k.get("api_key", "") for k in keys if k.get("type") == "secret" and k.get("name") == KEY_NAME), None)
if secret is None:
    sys.exit(f'No secret key named "{KEY_NAME}" yet; Vercel was not changed. Create it in Supabase first.')
if not (secret.startswith("sb_secret_") and secret.isascii() and secret.replace("_", "").replace("-", "").isalnum()):
    sys.exit("Supabase didn't return the full key; Vercel was not changed.")

# The key goes in through standard input, so it never appears in a command line.
result = run(["vercel", "env", "add", "SUPABASE_SECRET_KEY", "--environment", "production",
              "--sensitive", "--force", "--yes"], input=secret)
if result.returncode != 0:
    sys.exit("Vercel didn't accept it:\n" + (result.stdout + result.stderr).replace(secret, "[hidden]"))
print(f'Done: Vercel Production now has the "{KEY_NAME}" key. Redeploy before deleting the old one.')
