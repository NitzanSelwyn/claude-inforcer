# Claude Inforcer

A Chrome extension that blocks distracting websites when Claude Code is not running. Stay focused. Stay productive.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=flat-square&logo=google-chrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/-JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/-Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## How It Works

Claude Inforcer displays a fullscreen overlay on distracting websites (like X/Twitter) when Claude Code is **not** running. The moment you start Claude Code, the overlay disappears and you can access the site.

The idea is simple: if you're supposed to be working with Claude Code, you shouldn't be scrolling Twitter.

## Features

- **Automatic Detection** - Companion server detects when Claude Code is running
- **Sleek Overlay** - Non-intrusive, modern design that blocks distracting content
- **Manual Override** - Toggle off when you need a break
- **Temporary Dismiss** - Take a 5-minute break without disabling entirely
- **Real-time Status** - See Claude Code status in the extension popup

## Installation

### 1. Install the Chrome Extension

1. Clone this repository:
   ```bash
   git clone https://github.com/NitzanSelwyn/claude-inforcer.git
   cd claude-inforcer
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable **Developer mode** (toggle in top right)

4. Click **Load unpacked** and select the `extension` folder

### 2. Start the Companion Server

The companion server detects if Claude Code is running on your machine.

```bash
cd companion
node server.js
```

You should see:
```
╔═══════════════════════════════════════════════════════╗
║           Claude Inforcer Companion Server            ║
╠═══════════════════════════════════════════════════════╣
║   Status: Running                                     ║
║   Port:   51732                                       ║
║   URL:    http://localhost:51732/status               ║
╚═══════════════════════════════════════════════════════╝
```

### 3. (Optional) Run Server on Startup

To have the companion server start automatically:

**macOS (using launchd):**
```bash
# Create a launch agent
cat > ~/Library/LaunchAgents/com.claudeinforcer.companion.plist << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.claudeinforcer.companion</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/path/to/claude-inforcer/companion/server.js</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
</dict>
</plist>
EOF

# Load it
launchctl load ~/Library/LaunchAgents/com.claudeinforcer.companion.plist
```

**Linux (using systemd):**
```bash
# Create service file
sudo cat > /etc/systemd/user/claude-inforcer.service << EOF
[Unit]
Description=Claude Inforcer Companion Server

[Service]
ExecStart=/usr/bin/node /path/to/claude-inforcer/companion/server.js
Restart=always

[Install]
WantedBy=default.target
EOF

systemctl --user enable claude-inforcer
systemctl --user start claude-inforcer
```

## Usage

1. **Start working** - Run Claude Code in your terminal
2. **Visit X/Twitter** - No overlay, you can browse freely
3. **Stop Claude Code** - Overlay appears, blocking the site
4. **Take a break** - Click "Take a 5-minute break" for temporary access

### Extension Popup

Click the extension icon to:
- See if Claude Code is running
- Enable/disable the extension
- Toggle manual override

## Configuration

### Blocked Sites

By default, the extension blocks:
- `x.com`
- `twitter.com`

To add more sites, edit `extension/manifest.json`:

```json
"content_scripts": [
  {
    "matches": [
      "*://*.x.com/*",
      "*://*.twitter.com/*",
      "*://*.reddit.com/*",      // Add more sites
      "*://*.youtube.com/*"
    ],
    ...
  }
]
```

Also update `host_permissions` accordingly.

### Custom Port

Run the companion server on a different port:
```bash
node server.js --port 8080
```

Then update `extension/background.js`:
```javascript
const COMPANION_URL = 'http://localhost:8080/status';
```

## Project Structure

```
claude-inforcer/
├── extension/              # Chrome extension
│   ├── manifest.json       # Extension manifest
│   ├── background.js       # Service worker (status polling)
│   ├── content.js          # Content script (overlay injection)
│   ├── styles.css          # Overlay styles
│   ├── popup.html          # Extension popup UI
│   ├── popup.js            # Popup logic
│   └── icons/              # Extension icons
├── companion/              # Companion server
│   ├── server.js           # HTTP server for Claude detection
│   └── package.json
├── scripts/                # Build scripts
│   └── generate-icons.js   # Icon generator
└── README.md
```

## How Detection Works

The companion server checks for running Claude Code processes using system commands:

- **macOS/Linux**: `pgrep -f "claude"` or `ps aux | grep claude`
- **Windows**: `tasklist /FI "IMAGENAME eq claude.exe"`

The extension polls `http://localhost:51732/status` every 3 seconds and shows/hides the overlay based on the response.

## Troubleshooting

**Overlay doesn't disappear when Claude Code is running:**
- Make sure the companion server is running
- Check that Claude Code process is detectable: `pgrep -f claude`
- Verify the server is responding: `curl http://localhost:51732/status`

**Extension not working:**
- Reload the extension in `chrome://extensions/`
- Check the console for errors (right-click popup → Inspect)

## License

MIT License - feel free to modify and share!

---

*Built to enforce productivity. Because sometimes we need a little help staying focused.*
