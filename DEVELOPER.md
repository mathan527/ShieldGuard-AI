# ShieldGuard AI - Developer Guide

## 🎯 For Developers: How to Extend & Customize

---

## Architecture Overview

```
┌─────────────────┐
│   User Browser  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Content Script  │ ← Injects into every webpage
│  (DOM Analysis) │   Extracts features
└────────┬────────┘
         │ Message Passing
         ▼
┌─────────────────┐
│ Background      │ ← Service Worker
│  Service Worker │   Core logic & ML
│  (Analysis)     │   Score calculation
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Popup UI       │ ← User Interface
│  (Display)      │   Shows results
└─────────────────┘
```

---

## File Responsibilities

### `manifest.json`
- Extension configuration
- Permissions declaration
- Service worker registration
- Content script injection rules

### `background.js`
- Main analysis engine
- Feature extraction from URLs
- Risk score calculation
- Badge updates
- Notification system
- Scan history management

### `contentScript.js`
- DOM feature extraction
- Form analysis
- Script detection
- Inline warning overlay
- Dynamic content monitoring

### `popup.js`
- UI state management
- Score visualization
- History display
- User interactions

---

## Key Functions

### Background Service Worker

#### `analyzePage(url, html, features)`
Main analysis function that:
1. Extracts URL features
2. Extracts HTML features
3. Calculates risk score
4. Generates warnings
5. Returns complete analysis

#### `extractUrlFeatures(url)`
Analyzes URL for:
- Length metrics
- Character patterns
- Suspicious keywords
- Protocol validation
- Domain structure

#### `calculateRiskScore(features)`
Scoring algorithm:
- Starts at 100 (perfect)
- Deducts points for each risk factor
- Returns final score (0-100)

#### `updateBadge(tabId, score)`
Updates extension badge:
- Green (✓) for safe
- Orange (!) for suspicious  
- Red (⚠) for dangerous

---

## Customization Guide

### 1. Add New Detection Rules

**Location:** `background.js` → `calculateRiskScore()`

**Example: Detect .tk domains**
```javascript
function calculateRiskScore(features) {
  let score = 100;
  
  // Existing rules...
  
  // Add new rule
  if (features.hasTkDomain) score -= 20;
  
  return Math.max(0, Math.min(100, score));
}
```

**Add feature extraction:**
```javascript
function extractUrlFeatures(url) {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname;
  
  return {
    // Existing features...
    hasTkDomain: hostname.endsWith('.tk')
  };
}
```

---

### 2. Adjust Score Thresholds

**Location:** `background.js` → `getRiskLevel()`

```javascript
function getRiskLevel(score) {
  if (score >= 90) return 'safe';      // Stricter (was 80)
  if (score >= 60) return 'suspicious'; // Adjusted (was 50)
  return 'dangerous';
}
```

---

### 3. Customize Warning Messages

**Location:** `background.js` → `generateWarnings()`

```javascript
function generateWarnings(features) {
  const warnings = [];
  
  if (features.hasIpAddress) {
    warnings.push("⚠️ IP address detected - possible redirect");
  }
  
  if (!features.isHttps) {
    warnings.push("🔓 Insecure HTTP connection");
  }
  
  // Add your custom warnings
  if (features.hasTkDomain) {
    warnings.push("🚩 .tk domain - often used in phishing");
  }
  
  return warnings;
}
```

---

### 4. Modify UI Colors/Theme

**Location:** `popup/popup.css`

**Change gradient:**
```css
.header {
  /* Original */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  
  /* Blue theme */
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  
  /* Red theme */
  background: linear-gradient(135deg, #c31432 0%, #240b36 100%);
}
```

**Change risk colors:**
```css
/* Safe - Green */
.risk-badge.safe {
  background: linear-gradient(135deg, #00C853 0%, #00E676 100%);
}

/* Suspicious - Orange */
.risk-badge.suspicious {
  background: linear-gradient(135deg, #FFA726 0%, #FFB74D 100%);
}

/* Dangerous - Red */
.risk-badge.dangerous {
  background: linear-gradient(135deg, #F44336 0%, #E57373 100%);
}
```

---

### 5. Add New Features to Extract

**Location:** `contentScript.js` → `extractDomFeatures()`

**Example: Detect pop-ups**
```javascript
function extractDomFeatures() {
  const features = {
    // Existing features...
    
    // Add popup detection
    hasPopup: document.querySelectorAll('[onclick*="window.open"]').length > 0,
    
    // Add auto-submit forms
    hasAutoSubmit: document.querySelectorAll('form[onload*="submit"]').length > 0,
    
    // Add favicon check
    hasFavicon: document.querySelector('link[rel="icon"]') !== null
  };
  
  return features;
}
```

---

### 6. Integrate External APIs

**Example: Check domain age with WHOIS API**

```javascript
async function checkDomainAge(domain) {
  try {
    const response = await fetch(`https://api.whoisfreaks.com/v1.0/whois?apiKey=YOUR_KEY&whois=live&domainName=${domain}`);
    const data = await response.json();
    
    const creationDate = new Date(data.create_date);
    const ageInDays = (new Date() - creationDate) / (1000 * 60 * 60 * 24);
    
    return ageInDays < 30 ? 'new' : 'established';
  } catch (error) {
    return 'unknown';
  }
}
```

**Use in analysis:**
```javascript
async function analyzePage(url, html, features) {
  const urlObj = new URL(url);
  const domainAge = await checkDomainAge(urlObj.hostname);
  
  if (domainAge === 'new') {
    score -= 15; // Deduct for very new domains
  }
}
```

---

### 7. Add Machine Learning Integration

**Option A: TensorFlow.js (Browser)**

```javascript
// Load model
let model;
async function loadModel() {
  model = await tf.loadLayersModel('chrome-extension://YOUR_ID/model/model.json');
}

// Predict
async function predictWithML(features) {
  const inputTensor = tf.tensor2d([Object.values(features)]);
  const prediction = await model.predict(inputTensor);
  const probability = await prediction.data();
  return probability[0];
}
```

**Option B: Backend API**

```javascript
async function predictWithAPI(url, features) {
  const response = await fetch('http://localhost:8000/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, features })
  });
  
  return await response.json();
}
```

---

## Testing

### Manual Testing

1. **Test legitimate sites:**
   - google.com, github.com, wikipedia.org
   - Should score 90-100

2. **Test suspicious patterns:**
   - Long URLs with many hyphens
   - IP addresses instead of domains
   - Should score 50-79

3. **Test known phishing patterns:**
   - URLs with "verify-account"
   - HTTP sites with login forms
   - Should score 0-49

### Automated Testing

Create `tests/test.js`:

```javascript
const testCases = [
  { url: 'https://www.google.com', expected: 'safe' },
  { url: 'http://192.168.1.1/login', expected: 'dangerous' },
  { url: 'https://verify-account-now.xyz', expected: 'suspicious' }
];

testCases.forEach(test => {
  const result = analyzePage(test.url, '', {});
  console.assert(result.riskLevel === test.expected, 
    `Failed: ${test.url} - Expected ${test.expected}, got ${result.riskLevel}`);
});
```

---

## Debugging

### Enable Console Logging

**Background worker:**
```javascript
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Message received:', request);
  console.log('From tab:', sender.tab.id);
  // ... rest of code
});
```

**Content script:**
```javascript
console.log('ShieldGuard: Scanning page:', window.location.href);
console.log('ShieldGuard: Features extracted:', features);
```

### View Logs

1. **Background worker logs:**
   - Go to `chrome://extensions/`
   - Click "Inspect views: service worker"
   - Open Console tab

2. **Content script logs:**
   - Open Developer Tools on any page (F12)
   - Console tab shows content script logs

3. **Popup logs:**
   - Right-click extension icon
   - Click "Inspect popup"
   - Console tab

---

## Performance Optimization

### 1. Throttle DOM Monitoring

```javascript
// Debounce mutations
let rescanTimer;
const observer = new MutationObserver(() => {
  clearTimeout(rescanTimer);
  rescanTimer = setTimeout(scanPage, 2000); // Wait 2s
});
```

### 2. Cache Analysis Results

```javascript
const analysisCache = {};

async function analyzePage(url) {
  // Check cache first
  if (analysisCache[url]) {
    const age = Date.now() - analysisCache[url].timestamp;
    if (age < 300000) { // 5 minutes
      return analysisCache[url].result;
    }
  }
  
  // Perform analysis
  const result = await performAnalysis(url);
  
  // Cache result
  analysisCache[url] = {
    result,
    timestamp: Date.now()
  };
  
  return result;
}
```

### 3. Limit HTML Processing

```javascript
// Only analyze first 50KB of HTML
const html = document.documentElement.innerHTML.substring(0, 50000);
```

---

## Publishing to Chrome Web Store

### Preparation

1. **Create high-quality icons** (16px, 48px, 128px)
2. **Add promotional images** (440x280, 920x680, 1400x560)
3. **Write detailed description**
4. **Create privacy policy page**
5. **Test thoroughly on different sites**

### Submission Checklist

- ✅ All icons present
- ✅ Manifest version incremented
- ✅ No console errors
- ✅ Privacy policy URL
- ✅ Screenshots prepared
- ✅ Detailed description
- ✅ Permissions justified
- ✅ Tested on multiple browsers

### Package Extension

```powershell
# Zip extension folder (exclude .git, node_modules)
cd extension
Compress-Archive -Path * -DestinationPath ../shieldguard-ai.zip
```

### Upload

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Pay one-time $5 developer fee
3. Click "New Item"
4. Upload `shieldguard-ai.zip`
5. Fill in details
6. Submit for review

---

## Best Practices

### Security

- ✅ Never store sensitive data
- ✅ Validate all inputs
- ✅ Use HTTPS for external APIs
- ✅ Sanitize HTML before display
- ✅ Limit permissions to minimum required

### Performance

- ✅ Debounce frequent operations
- ✅ Cache analysis results
- ✅ Limit HTML processing
- ✅ Use efficient DOM queries
- ✅ Minimize memory usage

### UX

- ✅ Show loading states
- ✅ Provide clear error messages
- ✅ Make UI responsive
- ✅ Use intuitive icons
- ✅ Keep popup lightweight

---

## Common Issues & Solutions

### Issue: Extension doesn't load
**Solution:** Check manifest.json syntax with JSON validator

### Issue: Content script not injecting
**Solution:** Check permissions and `matches` pattern in manifest

### Issue: Badge not updating
**Solution:** Ensure tab ID is valid and permissions granted

### Issue: High memory usage
**Solution:** Clear analysisCache periodically, limit HTML size

---

## Resources

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Web Security Best Practices](https://owasp.org/www-project-web-security-testing-guide/)
- [Phishing Detection Research](https://scholar.google.com/scholar?q=phishing+detection)

---

## Contributing to Core

Want to contribute improvements?

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Update documentation
5. Submit pull request

**Code Style:**
- Use semicolons
- 2-space indentation
- Descriptive variable names
- Comments for complex logic
- JSDoc for functions

---

**Happy coding! 🛡️**
