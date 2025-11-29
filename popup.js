// ShieldGuard AI - Popup Script
// Handles UI updates and user interactions

document.addEventListener('DOMContentLoaded', function() {
  // Get current tab and analyze
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (tabs[0]) {
      const url = tabs[0].url;
      const tabId = tabs[0].id;
      
      // Check if URL is analyzable
      if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('about:')) {
        showError('Cannot analyze browser internal pages');
        return;
      }
      
      // Try to get cached result from storage first
      chrome.storage.local.get([`analysis_${url}`], function(data) {
        const cachedResult = data[`analysis_${url}`];
        
        if (cachedResult && (Date.now() - cachedResult.timestamp < 60000)) {
          // Use cached result if less than 1 minute old
          displayResults(cachedResult);
        } else {
          // Trigger new scan by injecting content script
          chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['contentScript.js']
          }).then(() => {
            // Wait a moment then check for results
            setTimeout(() => {
              chrome.storage.local.get([`analysis_${url}`], function(data) {
                const result = data[`analysis_${url}`];
                if (result) {
                  displayResults(result);
                } else {
                  showError('Page not ready. Please click Refresh Page.');
                }
              });
            }, 1500);
          }).catch((err) => {
            console.error("Script injection failed:", err);
            showError('Page not ready. Please click Refresh Page.');
          });
        }
      });
    }
  });
  
  // Button handlers
  document.getElementById('rescanBtn').addEventListener('click', rescanPage);
  document.getElementById('historyBtn').addEventListener('click', showHistory);
  document.getElementById('backBtn').addEventListener('click', hideHistory);
});

// Display analysis results
function displayResults(result) {
  // Hide loading
  document.getElementById('loading').style.display = 'none';
  
  // Show results
  document.getElementById('results').style.display = 'block';
  
  // Update score
  updateScoreMeter(result.score);
  document.getElementById('scoreValue').textContent = result.score;
  
  // Update risk badge
  const riskBadge = document.getElementById('riskBadge');
  riskBadge.textContent = result.riskLevel.toUpperCase();
  riskBadge.className = 'risk-badge ' + result.riskLevel;
  
  // Update URL info
  document.getElementById('currentUrl').textContent = new URL(result.url).hostname;
  document.getElementById('scanTime').textContent = formatTime(result.timestamp);
  
  // Show warnings or safe message
  if (result.warnings && result.warnings.length > 0) {
    const warningsSection = document.getElementById('warningsSection');
    const warningsList = document.getElementById('warningsList');
    
    warningsList.innerHTML = result.warnings
      .map(warning => `<div class="warning-item">${warning}</div>`)
      .join('');
    
    warningsSection.style.display = 'block';
    document.getElementById('safeMessage').style.display = 'none';
  } else {
    document.getElementById('warningsSection').style.display = 'none';
    document.getElementById('safeMessage').style.display = 'block';
  }
}

// Update score meter animation
function updateScoreMeter(score) {
  const arc = document.getElementById('scoreArc');
  const circumference = 251.2; // Approximate arc length
  const offset = circumference - (score / 100) * circumference;
  
  // Set arc offset
  arc.style.strokeDashoffset = offset;
  
  // Set color based on score
  let color;
  if (score >= 80) {
    color = '#00C853'; // Green
  } else if (score >= 50) {
    color = '#FFA726'; // Orange
  } else {
    color = '#F44336'; // Red
  }
  arc.style.stroke = color;
}

// Format timestamp
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Rescan current page
function rescanPage() {
  // Show loading
  document.getElementById('results').style.display = 'none';
  document.getElementById('loading').style.display = 'block';
  
  // Get current tab
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (tabs[0]) {
      // Reload content script
      chrome.tabs.reload(tabs[0].id, {}, function() {
        setTimeout(() => {
          location.reload();
        }, 1000);
      });
    }
  });
}

// Show history view
function showHistory() {
  chrome.runtime.sendMessage({ action: "get_history" }, function(history) {
    const historyList = document.getElementById('historyList');
    const emptyHistory = document.getElementById('emptyHistory');
    
    if (history && history.length > 0) {
      historyList.innerHTML = history.map(item => `
        <div class="history-item">
          <div class="history-item-header">
            <span class="history-score ${item.riskLevel}">${item.score}/100</span>
            <span class="history-badge ${item.riskLevel}">${item.riskLevel}</span>
          </div>
          <div class="history-url">${new URL(item.url).hostname}</div>
          <div class="history-time">${formatTime(item.timestamp)}</div>
        </div>
      `).join('');
      
      historyList.style.display = 'flex';
      emptyHistory.style.display = 'none';
    } else {
      historyList.style.display = 'none';
      emptyHistory.style.display = 'block';
    }
    
    // Show history view
    document.getElementById('results').style.display = 'none';
    document.getElementById('historyView').style.display = 'block';
  });
}

// Hide history view
function hideHistory() {
  document.getElementById('historyView').style.display = 'none';
  document.getElementById('results').style.display = 'block';
}

// Show error message
function showError(message) {
  document.getElementById('loading').innerHTML = `
    <div style="text-align: center; padding: 30px 20px;">
      <div style="font-size: 48px; margin-bottom: 15px;">⚠️</div>
      <p style="color: rgba(255, 255, 255, 0.8); font-size: 14px; font-weight: 600; margin-bottom: 15px;">${message}</p>
      <button id="refreshPageBtn" style="
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        margin-bottom: 10px;
      ">🔄 Refresh Page</button>
      <p style="color: rgba(255, 255, 255, 0.5); font-size: 11px;">The extension needs the page to reload to scan it properly.</p>
    </div>
  `;
  
  // Add refresh button handler
  setTimeout(() => {
    const refreshBtn = document.getElementById('refreshPageBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
          if (tabs[0]) {
            chrome.tabs.reload(tabs[0].id);
            window.close();
          }
        });
      });
      
      refreshBtn.addEventListener('mouseenter', () => {
        refreshBtn.style.transform = 'scale(1.05)';
      });
      refreshBtn.addEventListener('mouseleave', () => {
        refreshBtn.style.transform = 'scale(1)';
      });
    }
  }, 100);
}
