"""Create passwords for /host, give them to this computer and Vercel, and copy them
to your clipboard one at a time (macOS). Never prints them.

Run from anywhere:  python3 scripts/set-host-password.py
They are also kept in .env.host-password (ignored by Git). Running this again
reuses the same passwords.
"""
import os, pathlib, secrets, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SAVED = ROOT / ".env.host-password"
ENV = ROOT / ".env.local"

def write_private(path, text):
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f:
        f.write(text)

if not SAVED.exists():  # running again reuses the same passwords
    write_private(SAVED, "# Passwords for /host. Any username works.\n"
                  f"LIVE_SITE={secrets.token_urlsafe(18)}\n"
                  f"COMPUTER_AND_PREVIEW={secrets.token_urlsafe(18)}\n")
saved = dict(l.split("=", 1) for l in SAVED.read_text().splitlines() if "=" in l and not l.startswith("#"))

lines = ENV.read_text().splitlines() if ENV.exists() else []
lines = [l for l in lines if not l.startswith("HOST_PASSWORD=")]
write_private(ENV, "\n".join(lines + [f"HOST_PASSWORD={saved['COMPUTER_AND_PREVIEW']}"]) + "\n")

for environment, name in (("preview", "COMPUTER_AND_PREVIEW"), ("production", "LIVE_SITE")):
    result = subprocess.run(
        ["vercel", "env", "add", "HOST_PASSWORD", "--environment", environment, "--sensitive", "--force", "--yes"],
        cwd=ROOT, input=saved[name], capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"Vercel didn't accept the {environment} password:\n"
                 + (result.stdout + result.stderr).replace(saved[name], "[hidden]"))
    print(f"Vercel {environment}: done")

def copy(text):
    subprocess.run(["pbcopy"], input=text, text=True, check=True)

print("\nNow save both in your password manager, with the username: sam")
try:
    for title, name in (("Picnic host page (live site)", "LIVE_SITE"),
                        ("Picnic host page (computer and preview)", "COMPUTER_AND_PREVIEW")):
        copy(saved[name])
        input(f'Copied to your clipboard: "{title}". Paste it in, then press Enter here. ')
finally:
    copy("")  # don't leave a password on the clipboard
print("Done. Clipboard cleared.")
