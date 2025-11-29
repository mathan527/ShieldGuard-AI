// ShieldGuard AI - Background Service Worker
// Handles URL analysis, ML predictions, and threat detection

// Store analysis results
let analysisCache = {};
let scanHistory = [];

// Suspicious keywords commonly found in phishing sites
const SUSPICIOUS_KEYWORDS = [
  'verify', 'account', 'suspend', 'confirm', 'secure', 'update',
  'login', 'signin', 'banking', 'paypal', 'ebay', 'amazon',
  'password', 'credential', 'billing', 'payment', 'wallet'
];

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scan_page") {
    console.log("Scanning page:", request.url);
    
    // Check if sender has tab
    if (!sender || !sender.tab || !sender.tab.id) {
      sendResponse({ error: "Invalid sender or tab" });
      return true;
    }
    
    // Perform analysis
    analyzePage(request.url, request.html, request.features)
      .then(result => {
        // Store in history
        storeScanHistory(result);
        
        // Update badge based on risk level
        updateBadge(sender.tab.id, result.score);
        
        // Send result back
        sendResponse(result);
        
        // Show warning if dangerous
        if (result.riskLevel === 'dangerous') {
          showWarningNotification(request.url, result.score);
        }
      })
      .catch(error => {
        console.error("Analysis error:", error);
        sendResponse({ error: error.message || "Analysis failed" });
      });
    
    return true; // Keep channel open for async response
  }
  
  if (request.action === "get_history") {
    chrome.storage.local.get(['scanHistory'], (data) => {
      sendResponse(data.scanHistory || []);
    });
    return true;
  }
});

// Analyze page for phishing indicators
async function analyzePage(url, html, features) {
  try {
    // Extract URL features
    const urlFeatures = extractUrlFeatures(url);
    
    // Extract HTML features
    const htmlFeatures = extractHtmlFeatures(html, features);
    
    // Combine all features
    const allFeatures = { ...urlFeatures, ...htmlFeatures };
    
    // Calculate risk score (0-100, where 0 is most dangerous)
    const score = calculateRiskScore(allFeatures);
    
    // Determine risk level
    const riskLevel = getRiskLevel(score);
    
    // Prepare result
    const result = {
      url: url,
      score: score,
      riskLevel: riskLevel,
      features: allFeatures,
      timestamp: Date.now(),
      warnings: generateWarnings(allFeatures)
    };
    
    // Cache result in memory
    analysisCache[url] = result;
    
    // Also store in chrome.storage for popup access
    const storageKey = `analysis_${url}`;
    chrome.storage.local.set({ [storageKey]: result });
    
    return result;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
}

// Extract features from URL
function extractUrlFeatures(url) {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname;
  const path = urlObj.pathname;
  const fullUrl = url.toLowerCase();
  
  return {
    // Length features
    urlLength: url.length,
    hostnameLength: hostname.length,
    pathLength: path.length,
    
    // Domain features
    hasIpAddress: /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(hostname),
    subdomainCount: hostname.split('.').length - 2,
    dotCount: hostname.split('.').length - 1,
    hyphenCount: hostname.split('-').length - 1,
    underscoreCount: hostname.split('_').length - 1,
    
    // Suspicious patterns
    hasAtSymbol: url.includes('@'),
    hasDoubleSlash: path.includes('//'),
    hasHttpsInPath: path.toLowerCase().includes('https'),
    
    // Protocol
    isHttps: urlObj.protocol === 'https:',
    
    // Suspicious keywords
    hasSuspiciousKeywords: SUSPICIOUS_KEYWORDS.some(keyword => 
      fullUrl.includes(keyword)
    ),
    
    // Special characters
    specialCharCount: (url.match(/[!@#$%^&*()_+=[\]{}|;':",.<>?]/g) || []).length,
    
    // Port (non-standard ports are suspicious)
    hasNonStandardPort: urlObj.port && !['80', '443', ''].includes(urlObj.port)
  };
}

// Extract features from HTML content
function extractHtmlFeatures(html, domFeatures) {
  const htmlLower = html.toLowerCase();
  
  return {
    // Form features
    hasPasswordField: domFeatures.hasPasswordField || htmlLower.includes('type="password"'),
    hasHiddenFields: domFeatures.hasHiddenFields || htmlLower.includes('type="hidden"'),
    formCount: domFeatures.formCount || 0,
    
    // External resources
    iframeCount: domFeatures.iframeCount || 0,
    hasSuspiciousIframe: domFeatures.hasSuspiciousIframe || false,
    externalScriptCount: domFeatures.externalScriptCount || 0,
    
    // Content features
    hasLoginForm: /login|sign.?in|log.?in/i.test(html),
    hasCreditCardField: /card.?number|cvv|credit.?card/i.test(html),
    
    // Meta tags
    hasNoIndex: htmlLower.includes('noindex'),
    
    // Redirects
    hasMetaRedirect: /<meta[^>]*http-equiv=["']refresh["']/i.test(html),
    
    // Suspicious patterns
    hasPopup: /window\.open|popup/i.test(html),
    hasObfuscatedJs: /eval\(|unescape\(|fromCharCode/i.test(html)
  };
}

// Calculate risk score based on features (0-100, lower is more dangerous)
function calculateRiskScore(features) {
  let score = 100; // Start with perfect score
  
  // URL-based deductions
  if (features.hasIpAddress) score -= 25;
  if (!features.isHttps) score -= 15;
  if (features.hasAtSymbol) score -= 20;
  if (features.hasDoubleSlash) score -= 15;
  if (features.hasHttpsInPath) score -= 20;
  if (features.urlLength > 75) score -= 10;
  if (features.subdomainCount > 3) score -= 10;
  if (features.hyphenCount > 3) score -= 10;
  if (features.hasSuspiciousKeywords) score -= 15;
  if (features.specialCharCount > 5) score -= 10;
  if (features.hasNonStandardPort) score -= 15;
  
  // HTML-based deductions
  if (features.hasPasswordField && features.hasHiddenFields) score -= 20;
  if (features.hasSuspiciousIframe) score -= 25;
  if (features.hasLoginForm && !features.isHttps) score -= 30;
  if (features.hasCreditCardField && !features.isHttps) score -= 35;
  if (features.hasMetaRedirect) score -= 15;
  if (features.hasObfuscatedJs) score -= 20;
  if (features.externalScriptCount > 10) score -= 10;
  if (features.formCount > 5) score -= 10;
  
  // Ensure score is within 0-100 range
  return Math.max(0, Math.min(100, score));
}

// Determine risk level from score
function getRiskLevel(score) {
  if (score >= 80) return 'safe';
  if (score >= 50) return 'suspicious';
  return 'dangerous';
}

// Generate human-readable warnings
function generateWarnings(features) {
  const warnings = [];
  
  if (features.hasIpAddress) warnings.push("URL uses IP address instead of domain name");
  if (!features.isHttps) warnings.push("Not using secure HTTPS connection");
  if (features.hasAtSymbol) warnings.push("URL contains @ symbol (redirect trick)");
  if (features.hasLoginForm && !features.isHttps) warnings.push("Login form on insecure connection");
  if (features.hasSuspiciousIframe) warnings.push("Contains suspicious external iframe");
  if (features.hasObfuscatedJs) warnings.push("Contains obfuscated JavaScript code");
  if (features.hasCreditCardField && !features.isHttps) warnings.push("Payment form on insecure connection");
  if (features.urlLength > 75) warnings.push("Unusually long URL");
  if (features.hasSuspiciousKeywords) warnings.push("URL contains suspicious keywords");
  if (features.hasMetaRedirect) warnings.push("Page contains automatic redirect");
  
  return warnings;
}

// Update extension badge
function updateBadge(tabId, score) {
  const riskLevel = getRiskLevel(score);
  
  let color, text;
  if (riskLevel === 'safe') {
    color = '#00C853'; // Green
    text = '✓';
  } else if (riskLevel === 'suspicious') {
    color = '#FFA726'; // Orange
    text = '!';
  } else {
    color = '#F44336'; // Red
    text = '⚠';
  }
  
  chrome.action.setBadgeBackgroundColor({ color, tabId });
  chrome.action.setBadgeText({ text, tabId });
}

// Show warning notification
function showWarningNotification(url, score) {
  // Check if notifications API is available
  if (chrome.notifications) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'assets/icon.png',
      title: 'ShieldGuard AI - Phishing Warning',
      message: `Dangerous website detected!\nSafety Score: ${score}/100\nProceed with extreme caution.`,
      priority: 2
    }).catch(err => {
      console.log("Notification not shown:", err);
    });
  }
}

// Store scan in history
function storeScanHistory(result) {
  chrome.storage.local.get(['scanHistory'], (data) => {
    let history = data.scanHistory || [];
    
    // Add new scan
    history.unshift({
      url: result.url,
      score: result.score,
      riskLevel: result.riskLevel,
      timestamp: result.timestamp
    });
    
    // Keep only last 100 scans
    history = history.slice(0, 100);
    
    // Save back to storage
    chrome.storage.local.set({ scanHistory: history });
  });
}

// Listen for tab updates to scan new pages
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Quick URL-only pre-scan
    const urlFeatures = extractUrlFeatures(tab.url);
    const preliminaryScore = calculateRiskScore({ ...urlFeatures, formCount: 0 });
    updateBadge(tabId, preliminaryScore);
  }
});

console.log("ShieldGuard AI background service worker initialized");
