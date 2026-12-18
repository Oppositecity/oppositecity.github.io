#!/bin/bash
# Installs the FEELHOSE always-on reader on this Mac and starts it under launchd.
# Run it again to update the reader; it keeps everything it has recorded.
#
#   curl -fsSL https://raw.githubusercontent.com/Oppositecity/oppositecity.github.io/main/scripts/feelhose-reader/install.sh | bash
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
curl -fsSL "$SRC/reader.mjs" -o "$HOME_DIR/reader.mjs.new"
mv "$HOME_DIR/reader.mjs.new" "$HOME_DIR/reader.mjs"

if [ ! -s "$HOME_DIR/token" ]; then
  echo "No token yet. Copy the GitHub token, then run:"
  echo "  pbpaste > ~/.feelhose/token && chmod 600 ~/.feelhose/token"
  echo "and run this installer again."; exit 1
fi
chmod 600 "$HOME_DIR/token"

echo "Checking the token and the data repository..."
"$NODE" "$HOME_DIR/reader.mjs" --check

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
