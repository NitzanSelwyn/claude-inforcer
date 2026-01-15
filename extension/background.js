// Claude Inforcer - Background Service Worker
// Polls the companion server to check if Claude Code is running

const COMPANION_URL = 'http://localhost:51732/status';
const POLL_INTERVAL = 3000; // 3 seconds

let claudeCodeRunning = false;
let extensionEnabled = true;
let manualOverride = false;

// Initialize state from storage
chrome.storage.local.get(['extensionEnabled', 'manualOverride'], (result) => {
  extensionEnabled = result.extensionEnabled !== false;
  manualOverride = result.manualOverride || false;
});

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes.extensionEnabled) {
      extensionEnabled = changes.extensionEnabled.newValue;
      broadcastStatus();
    }
    if (changes.manualOverride) {
      manualOverride = changes.manualOverride.newValue;
      broadcastStatus();
    }
  }
});

// Check if Claude Code is running
async function checkClaudeCodeStatus() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(COMPANION_URL, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      claudeCodeRunning = data.running || false;
    } else {
      // Server responded but with error - assume not running
      claudeCodeRunning = false;
    }
  } catch (error) {
    // Can't reach companion server - assume Claude Code not running
    // This is the fail-safe: if detection fails, enforce the block
    claudeCodeRunning = false;
  }

  broadcastStatus();
}

// Broadcast current status to all content scripts
function broadcastStatus() {
  const shouldShowOverlay = extensionEnabled && !manualOverride && !claudeCodeRunning;

  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      if (tab.url && (tab.url.includes('x.com') || tab.url.includes('twitter.com'))) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'STATUS_UPDATE',
          showOverlay: shouldShowOverlay,
          claudeCodeRunning: claudeCodeRunning,
          extensionEnabled: extensionEnabled,
          manualOverride: manualOverride
        }).catch(() => {
          // Tab might not have content script loaded yet
        });
      }
    });
  });
}

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_STATUS') {
    sendResponse({
      claudeCodeRunning: claudeCodeRunning,
      extensionEnabled: extensionEnabled,
      manualOverride: manualOverride,
      showOverlay: extensionEnabled && !manualOverride && !claudeCodeRunning
    });
    return true;
  }

  if (message.type === 'TOGGLE_EXTENSION') {
    extensionEnabled = message.enabled;
    chrome.storage.local.set({ extensionEnabled });
    broadcastStatus();
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'TOGGLE_OVERRIDE') {
    manualOverride = message.override;
    chrome.storage.local.set({ manualOverride });
    broadcastStatus();
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'TEMPORARY_DISMISS') {
    // Allow temporary dismissal (5 minutes)
    manualOverride = true;
    chrome.storage.local.set({ manualOverride });
    broadcastStatus();

    setTimeout(() => {
      manualOverride = false;
      chrome.storage.local.set({ manualOverride });
      broadcastStatus();
    }, 5 * 60 * 1000); // 5 minutes

    sendResponse({ success: true });
    return true;
  }
});

// Start polling
checkClaudeCodeStatus();
setInterval(checkClaudeCodeStatus, POLL_INTERVAL);

// Also check when extension is installed/updated
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    extensionEnabled: true,
    manualOverride: false
  });
});
