// Claude Inforcer - Popup Script

const toggleEnabled = document.getElementById('toggle-enabled');
const toggleOverride = document.getElementById('toggle-override');
const claudeIndicator = document.getElementById('claude-indicator');
const claudeStatus = document.getElementById('claude-status');
const overlayStatus = document.getElementById('overlay-status');

// Update UI with current status
function updateUI(status) {
  // Claude Code status
  if (status.claudeCodeRunning) {
    claudeIndicator.className = 'status-indicator running';
    claudeStatus.textContent = 'Running';
  } else {
    claudeIndicator.className = 'status-indicator stopped';
    claudeStatus.textContent = 'Not Running';
  }

  // Toggle states
  toggleEnabled.checked = status.extensionEnabled;
  toggleOverride.checked = status.manualOverride;

  // Overlay status
  if (!status.extensionEnabled) {
    overlayStatus.textContent = 'Disabled';
  } else if (status.manualOverride) {
    overlayStatus.textContent = 'Overridden';
  } else if (status.claudeCodeRunning) {
    overlayStatus.textContent = 'Hidden';
  } else {
    overlayStatus.textContent = 'Active';
  }
}

// Get initial status
chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
  if (response) {
    updateUI(response);
  }
});

// Handle extension toggle
toggleEnabled.addEventListener('change', (e) => {
  chrome.runtime.sendMessage({
    type: 'TOGGLE_EXTENSION',
    enabled: e.target.checked
  }, () => {
    chrome.runtime.sendMessage({ type: 'GET_STATUS' }, updateUI);
  });
});

// Handle override toggle
toggleOverride.addEventListener('change', (e) => {
  chrome.runtime.sendMessage({
    type: 'TOGGLE_OVERRIDE',
    override: e.target.checked
  }, () => {
    chrome.runtime.sendMessage({ type: 'GET_STATUS' }, updateUI);
  });
});

// Refresh status periodically
setInterval(() => {
  chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
    if (response) {
      updateUI(response);
    }
  });
}, 2000);
