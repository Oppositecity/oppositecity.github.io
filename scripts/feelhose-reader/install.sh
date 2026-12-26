#!/bin/bash
# Installs the FEELHOSE always-on reader on this Mac and starts it under launchd.
# Run it again to update the reader; it keeps everything it has recorded.
#
#   curl -fsSL --retry 5 --retry-all-errors https://raw.githubusercontent.com/Oppositecity/oppositecity.github.io/main/scripts/feelhose-reader/install.sh | bash
#
# If raw.githubusercontent.com answers 503, the same script comes from GitHub's API:
#   curl -fsSL -H "Accept: application/vnd.github.raw" "https://api.github.com/repos/Oppositecity/oppositecity.github.io/contents/scripts/feelhose-reader/install.sh?ref=main" | bash
#
# Set FEELHOSE_REF to install from a branch other than main.
set -euo pipefail

REF="${FEELHOSE_REF:-main}"
SRC="https://raw.githubusercontent.com/Oppositecity/oppositecity.github.io/$REF/scripts/feelhose-reader"
HOME_DIR="$HOME/.feelhose"
LABEL="city.opposite.feelhose"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG="$HOME/Library/Logs/feelhose-reader.log"

NODE="$(command -v node || true)"
if [ -z "$NODE" ]; then
  echo "Node isn't installed. Get the LTS installer from https://nodejs.org, run it, then run this again."; exit 1
fi
MAJOR="$("$NODE" -p 'process.versions.node.split(".")[0]')"
if [ "$MAJOR" -lt 22 ]; then
  echo "Node $("$NODE" -v) is too old; the reader needs 22 or newer. Get the LTS installer from https://nodejs.org."; exit 1
fi

mkdir -p "$HOME_DIR" "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
# raw.githubusercontent.com can answer 503 for a while from some places; GitHub's API serves the same file.
API="https://api.github.com/repos/Oppositecity/oppositecity.github.io/contents/scripts/feelhose-reader"
curl -fsSL --retry 2 --retry-delay 2 "$SRC/reader.mjs" -o "$HOME_DIR/reader.mjs.new" \
  || curl -fsSL --retry 3 --retry-delay 3 -H "Accept: application/vnd.github.raw" "$API/reader.mjs?ref=$REF" -o "$HOME_DIR/reader.mjs.new"
mv "$HOME_DIR/reader.mjs.new" "$HOME_DIR/reader.mjs"

if ! git --version >/dev/null 2>&1; then
  echo "git isn't installed. Run:  xcode-select --install  then run this again."; exit 1
fi

# The reader writes with a deploy key (an SSH key that can write to the data repository
# and nothing else). A GitHub token in ~/.feelhose/token works instead, if there is one.
if [ -s "$HOME_DIR/token" ]; then
  chmod 600 "$HOME_DIR/token"
else
  if [ ! -f "$HOME_DIR/deploy_key" ]; then
    ssh-keygen -q -t ed25519 -N "" -C "feelhose-reader@$(hostname -s)" -f "$HOME_DIR/deploy_key"
  fi
  chmod 600 "$HOME_DIR/deploy_key"
  echo "Deploy key (public half, safe to share):"
  echo
  cat "$HOME_DIR/deploy_key.pub"
  echo
fi

# A copy on Tangled too, if asked for: FEELHOSE_TANGLED=handle/repo before bash. Kept for later runs.
if [ -n "${FEELHOSE_TANGLED:-}" ]; then printf '%s\n' "$FEELHOSE_TANGLED" > "$HOME_DIR/tangled"; fi

echo "Checking it can write to the data repository..."
if ! "$NODE" "$HOME_DIR/reader.mjs" --check; then
  echo
  echo "Add the key above at https://github.com/Oppositecity/feelhose-data/settings/keys/new"
  echo "with \"Allow write access\" ticked, then run this installer again."
  exit 1
fi

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/caffeinate</string><string>-i</string>
    <string>$NODE</string><string>$HOME_DIR/reader.mjs</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict>
</plist>
EOF

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Running. Watch it with:  tail -f $LOG"
echo "Stop it with:            launchctl bootout gui/$(id -u)/$LABEL"
