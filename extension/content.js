// Claude Inforcer - Content Script
// Injects and manages the blocking overlay

let overlay = null;
let isOverlayVisible = false;

// Create the overlay element
function createOverlay() {
  if (overlay) return overlay;

  overlay = document.createElement('div');
  overlay.id = 'claude-inforcer-overlay';
  overlay.innerHTML = `
    <div class="claude-inforcer-content">
      <div class="claude-inforcer-icon">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="4"/>
          <path d="M30 50 L45 65 L70 35" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h1 class="claude-inforcer-title">Time to Focus</h1>
      <p class="claude-inforcer-message">Claude Code is not running.<br/>Get back to work!</p>
      <div class="claude-inforcer-hint">
        Start Claude Code to access this site
      </div>
      <button class="claude-inforcer-dismiss" id="claude-inforcer-dismiss">
        Take a 5-minute break
      </button>
    </div>
  `;

  // Add dismiss button handler
  overlay.querySelector('#claude-inforcer-dismiss').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'TEMPORARY_DISMISS' });
  });

  return overlay;
}

// Show the overlay
function showOverlay() {
  if (isOverlayVisible) return;

  const overlayEl = createOverlay();

  // Ensure body exists
  if (document.body) {
    document.body.appendChild(overlayEl);
    // Trigger animation
    requestAnimationFrame(() => {
      overlayEl.classList.add('visible');
    });
    isOverlayVisible = true;
  } else {
    // Wait for body to be available
    const observer = new MutationObserver(() => {
      if (document.body) {
        observer.disconnect();
        document.body.appendChild(overlayEl);
        requestAnimationFrame(() => {
          overlayEl.classList.add('visible');
        });
        isOverlayVisible = true;
      }
    });
    observer.observe(document.documentElement, { childList: true });
  }
}

// Hide the overlay
function hideOverlay() {
  if (!isOverlayVisible || !overlay) return;

  overlay.classList.remove('visible');
  setTimeout(() => {
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    isOverlayVisible = false;
  }, 300); // Match CSS transition duration
}

// Listen for status updates from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'STATUS_UPDATE') {
    if (message.showOverlay) {
      showOverlay();
    } else {
      hideOverlay();
    }
  }
});

// Request initial status when content script loads
chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
  if (response && response.showOverlay) {
    showOverlay();
  }
});

// Also check periodically in case background connection was lost
setInterval(() => {
  chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
    if (chrome.runtime.lastError) {
      // Extension context invalidated, show overlay as fallback
      showOverlay();
      return;
    }
    if (response && response.showOverlay) {
      showOverlay();
    } else if (response) {
      hideOverlay();
    }
  });
}, 5000);
