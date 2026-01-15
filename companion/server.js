#!/usr/bin/env node

/**
 * Claude Inforcer Companion Server
 *
 * A lightweight HTTP server that detects if Claude Code is running
 * and exposes the status via a local endpoint for the Chrome extension.
 *
 * Usage: node server.js [--port PORT]
 */

const http = require('http');
const { exec } = require('child_process');
const os = require('os');

const DEFAULT_PORT = 51732;
const CHECK_INTERVAL = 2000; // Check every 2 seconds

// Parse command line arguments
const args = process.argv.slice(2);
let port = DEFAULT_PORT;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--port' && args[i + 1]) {
    port = parseInt(args[i + 1], 10);
  }
}

// Current status
let claudeCodeRunning = false;
let lastCheck = null;

/**
 * Check if Claude Code is running
 * Works on macOS, Linux, and Windows
 */
function checkClaudeCode() {
  return new Promise((resolve) => {
    const platform = os.platform();
    let command;

    if (platform === 'win32') {
      // Windows: use tasklist
      command = 'tasklist /FI "IMAGENAME eq claude.exe" /NH';
    } else {
      // macOS/Linux: use pgrep or ps
      // Looking for 'claude' process (the CLI)
      command = 'pgrep -f "claude" || ps aux | grep -E "[c]laude" | grep -v "claude-inforcer"';
    }

    exec(command, (error, stdout, stderr) => {
      if (platform === 'win32') {
        // On Windows, check if claude.exe appears in output
        claudeCodeRunning = stdout.toLowerCase().includes('claude.exe');
      } else {
        // On Unix-like systems, pgrep returns exit code 0 if found
        // Also check stdout for claude process
        const output = stdout.trim();
        claudeCodeRunning = !error && output.length > 0;
      }

      lastCheck = new Date().toISOString();
      resolve(claudeCodeRunning);
    });
  });
}

// Create HTTP server
const server = http.createServer((req, res) => {
  // Enable CORS for Chrome extension
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Status endpoint
  if (req.url === '/status' && req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({
      running: claudeCodeRunning,
      lastCheck: lastCheck,
      serverTime: new Date().toISOString()
    }));
    return;
  }

  // Health check
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  // 404 for other routes
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

// Start periodic checking
checkClaudeCode(); // Initial check
setInterval(checkClaudeCode, CHECK_INTERVAL);

// Start server
server.listen(port, '127.0.0.1', () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║           Claude Inforcer Companion Server            ║
╠═══════════════════════════════════════════════════════╣
║                                                       ║
║   Status: Running                                     ║
║   Port:   ${port}                                        ║
║   URL:    http://localhost:${port}/status                ║
║                                                       ║
║   The Chrome extension will now auto-detect           ║
║   when Claude Code is running.                        ║
║                                                       ║
║   Press Ctrl+C to stop                                ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down companion server...');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  server.close(() => {
    process.exit(0);
  });
});
