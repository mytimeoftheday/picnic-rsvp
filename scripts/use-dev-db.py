"""Point .env.local at the picnic-rsvp-dev database. Never prints a key.

Run from anywhere:  python3 scripts/use-dev-db.py
"""
import json, os, pathlib, subprocess, sys

DEV_REF = "ioyybhacmvmnpiildnhm"  # picnic-rsvp-dev (not secret)
ENV = pathlib.Path(__file__).resolve().parent.parent / ".env.local"

result = subprocess.run(
    ["supabase", "projects", "api-keys", f"--remote={DEV_REF}", "--reveal", "--output-format", "json"],
    capture_output=True, text=True, stdin=subprocess.DEVNULL,
)
# The output holds keys, so it is never shown, not even in error messages.
try:
    keys = json.loads(result.stdout)["keys"]
    secret = next(k["api_key"] for k in keys if k["type"] == "secret")
    assert secret.startswith("sb_secret_") and secret.isascii() and secret.replace("_", "").replace("-", "").isalnum()
except Exception:
    sys.exit("Couldn't get the dev secret key, so .env.local was not changed. Try: supabase login")

new = {"SUPABASE_URL": f"https://{DEV_REF}.supabase.co", "SUPABASE_SECRET_KEY": secret}
old = ENV.read_text().splitlines() if ENV.exists() else []
lines = [l for l in old if l.split("=", 1)[0].strip().removeprefix("export ") not in new]
lines += [f"{name}={value}" for name, value in new.items()]

temp = ENV.with_name(".env.local.tmp")  # ignored by Git, like every .env file
temp.unlink(missing_ok=True)
with os.fdopen(os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as f:
    f.write("\n".join(lines) + "\n")
temp.replace(ENV)
print("Done: .env.local now points at picnic-rsvp-dev. Restart the app.")
