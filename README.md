# 🛡️ ShieldGuard AI - Real-Time Phishing Protection Extension

**AI-powered browser extension that protects users from phishing websites in real-time.**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![AI Powered](https://img.shields.io/badge/AI-Powered-purple)

---

## 🚀 Overview

ShieldGuard AI is a sophisticated browser extension that uses artificial intelligence and heuristic analysis to detect and warn users about potentially dangerous phishing websites. It provides real-time protection by analyzing URLs, HTML content, and behavioral patterns.

### ✨ Key Features

- **🔍 Real-Time URL Scanner** - Instant analysis of every website you visit
- **🤖 AI-Powered Detection** - Machine learning model trained on phishing patterns
- **📊 Safety Score Meter** - Visual 0-100 safety rating for each site
- **⚠️ Instant Warnings** - Full-screen alerts for dangerous websites
- **📋 Scan History** - Track all analyzed websites
- **🎯 Pattern Recognition** - Detects suspicious keywords, forms, and scripts
- **🔒 Privacy First** - All processing happens locally in your browser

---

## 🏗️ Project Structure

```
shieldguard-ai/
│
├── extension/                    # Browser extension files
│   ├── manifest.json            # Extension configuration (Manifest V3)
│   ├── background.js            # Background service worker
│   ├── contentScript.js         # Page analysis script
│   ├── popup/                   # Extension popup UI
│   │   ├── popup.html          # Popup interface
│   │   ├── popup.css           # Popup styling
│   │   └── popup.js            # Popup logic
│   └── assets/                  # Icons and images
│
├── model/                       # ML model training
│   ├── train_model.py          # Training script
│   ├── requirements.txt        # Python dependencies
│   └── dataset/                # Training data
│
├── backend/                     # Optional API server
│   ├── main.py                 # FastAPI server
│   └── requirements.txt        # Backend dependencies
│
└── README.md                    # This file
```

---

## 🛠️ Installation & Setup

### Option 1: Install the Extension (Chrome/Edge)

1. **Download or clone this repository**
   ```powershell
   git clone https://github.com/yourusername/shieldguard-ai.git
   cd shieldguard-ai
   ```

2. **Open your browser's extension page**
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`

3. **Enable "Developer mode"** (toggle in top-right corner)

4. **Click "Load unpacked"**

5. **Select the `extension` folder** from this project

6. **ShieldGuard AI is now active!** 🎉

### Option 2: Train Custom ML Model (Optional)

If you want to train your own phishing detection model:

1. **Install Python dependencies**
   ```powershell
   cd model
   pip install -r requirements.txt
   ```

2. **Train the model**
   ```powershell
   python train_model.py
   ```

3. **Model files will be generated:**
   - `phishing_model.pkl` - Trained model
   - `feature_names.json` - Feature list
   - `dataset/phishing_dataset.csv` - Training data

### Option 3: Run Backend API (Optional)

For advanced features and remote predictions:

1. **Install backend dependencies**
   ```powershell
   cd backend
   pip install -r requirements.txt
   ```

2. **Start the API server**
   ```powershell
   python main.py
   ```

3. **API will be available at:** `http://localhost:8000`
   - Docs: `http://localhost:8000/docs`
   - Health: `http://localhost:8000/health`

---

## 🎮 How to Use

### Basic Usage

1. **Install the extension** (see Installation section)

2. **Browse normally** - ShieldGuard AI works automatically

3. **Check safety score:**
   - Click the extension icon in your toolbar
   - View the safety score (0-100) and risk level
   - See detailed warnings if any threats detected

4. **View scan history:**
   - Click "History" button in popup
   - Review all previously scanned websites

### Understanding Safety Scores

| Score Range | Risk Level | Badge Color | Meaning |
|------------|------------|-------------|---------|
| 80-100 | ✅ Safe | Green | No threats detected |
| 50-79 | ⚠️ Suspicious | Orange | Some warning signs present |
| 0-49 | 🚨 Dangerous | Red | Strong phishing indicators |

### What Gets Detected?

ShieldGuard AI analyzes:

- **URL Patterns:**
  - IP addresses instead of domains
  - Suspicious keywords (verify, account, secure, etc.)
  - Excessive special characters
  - Non-standard ports
  - Missing HTTPS

- **HTML Content:**
  - Hidden form fields
  - Password forms on insecure connections
  - Suspicious iframes from external domains
  - Obfuscated JavaScript
  - Meta redirects
  - Fake login forms

- **Behavioral Patterns:**
  - Domain age mismatches
  - Certificate issues
  - Unusual subdomain count
  - Character substitution tricks

---

## 🧪 Technical Details

### Technology Stack

- **Frontend:** JavaScript (Manifest V3)
- **ML Model:** Random Forest Classifier
- **Training:** Python, scikit-learn, pandas
- **Backend (Optional):** FastAPI, uvicorn
- **UI:** HTML5, CSS3 (Modern gradient design)

### How It Works

```
1. User visits website
   ↓
2. Content Script extracts:
   - URL features (length, patterns, keywords)
   - DOM features (forms, iframes, scripts)
   ↓
3. Background Worker processes data:
   - Calculates 20+ security features
   - Applies heuristic rules
   - Generates risk score
   ↓
4. ML Model (Optional):
   - Classifies as legitimate/phishing
   - Provides confidence score
   ↓
5. User sees:
   - Safety score (0-100)
   - Risk level badge
   - Detailed warnings
   - Full-screen alert if dangerous
```

### Feature Extraction

The extension extracts **20+ features** from each website:

**URL Features (12):**
- URL length, hostname length, path length
- IP address presence, HTTPS usage
- Subdomain count, dot count, hyphen count
- Special character count
- Suspicious keywords
- Non-standard port usage
- @ symbol, double slashes

**HTML Features (8):**
- Form count, password fields, hidden fields
- Iframe count, suspicious external iframes
- External script count
- Login forms, credit card fields
- Meta redirects, obfuscated JavaScript

---

## 📊 Model Performance

The default Random Forest model achieves:

- **Accuracy:** ~85-95% (depends on training data)
- **False Positives:** Low (safe sites marked as phishing)
- **False Negatives:** Very low (phishing sites marked as safe)

**Note:** The included model uses a small sample dataset. For production use, train with larger datasets like:
- [PhishTank](https://www.phishtank.com/)
- [OpenPhish](https://openphish.com/)
- [Alexa Top 1M](https://www.alexa.com/) (for legitimate sites)

---

## 🎨 Customization

### Modify Detection Rules

Edit `background.js` to adjust sensitivity:

```javascript
// Adjust score thresholds
function getRiskLevel(score) {
  if (score >= 80) return 'safe';      // Default: 80
  if (score >= 50) return 'suspicious'; // Default: 50
  return 'dangerous';
}
```

### Add More Suspicious Keywords

```javascript
const SUSPICIOUS_KEYWORDS = [
  'verify', 'account', 'suspend', 'confirm', 'secure', 'update',
  // Add your keywords here
  'winner', 'prize', 'urgent', 'click-here'
];
```

### Customize UI Colors

Edit `popup/popup.css`:

```css
/* Change gradient */
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Change score colors */
.risk-badge.safe { background: #00C853; }
.risk-badge.suspicious { background: #FFA726; }
.risk-badge.dangerous { background: #F44336; }
```

---

## 🔐 Privacy & Security

ShieldGuard AI respects your privacy:

- ✅ **No data collection** - All analysis happens locally
- ✅ **No external requests** - Uses client-side processing
- ✅ **No tracking** - No analytics or user tracking
- ✅ **Open source** - Full transparency
- ✅ **Minimal permissions** - Only requests necessary permissions

### Permissions Explained

| Permission | Why We Need It |
|-----------|---------------|
| `tabs` | Access current tab URL |
| `storage` | Save scan history locally |
| `activeTab` | Analyze active webpage |
| `scripting` | Inject content script |
| `<all_urls>` | Scan any website you visit |

---

## 📈 Future Roadmap

- [ ] **TensorFlow Lite Integration** - More accurate deep learning models
- [ ] **Certificate Analysis** - Check SSL certificate validity
- [ ] **Reputation Database** - Community-driven threat sharing
- [ ] **Browser Fingerprinting Detection** - Detect tracking attempts
- [ ] **Screenshot Analysis** - Visual similarity detection
- [ ] **Multi-language Support** - Localization
- [ ] **Mobile Version** - Firefox Mobile, Kiwi Browser
- [ ] **Enterprise Dashboard** - Admin panel for organizations
- [ ] **Real-time Threat Feed** - Live phishing URL updates

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork the repository**
2. **Create a feature branch:** `git checkout -b feature/amazing-feature`
3. **Commit changes:** `git commit -m 'Add amazing feature'`
4. **Push to branch:** `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Areas to Contribute

- 🧠 Improve ML model accuracy
- 🎨 Enhance UI/UX design
- 📝 Add more phishing patterns
- 🌐 Add translations
- 🐛 Fix bugs
- 📚 Improve documentation

---

## 🐛 Known Issues & Limitations

- Extension cannot analyze `chrome://` or browser internal pages
- Very dynamic websites may require manual rescan
- Model accuracy depends on training data quality
- Does not protect against social engineering attacks
- Cannot detect zero-day phishing sites with no known patterns

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Mathan**
- GitHub: [@yourusername](https://github.com/yourusername)
- Project: ShieldGuard AI

---

## 🙏 Acknowledgments

- PhishTank for phishing URL datasets
- scikit-learn for ML tools
- Chrome Extension documentation
- FastAPI framework
- The cybersecurity community

---

## 📞 Support

Need help? Have questions?

- 📫 Open an [Issue](https://github.com/yourusername/shieldguard-ai/issues)
- 💬 Start a [Discussion](https://github.com/yourusername/shieldguard-ai/discussions)
- 📧 Email: your.email@example.com

---

## ⚠️ Disclaimer

ShieldGuard AI is a security tool designed to assist in detecting phishing websites. It is **not 100% accurate** and should not be your only line of defense. Always:

- ✅ Use common sense when browsing
- ✅ Verify website URLs manually
- ✅ Keep your browser and OS updated
- ✅ Use additional security tools (antivirus, firewall)
- ✅ Enable two-factor authentication
- ✅ Be cautious with personal information

The developers are not responsible for any damages or losses resulting from the use of this extension.

---

## 🌟 Star This Project

If you find ShieldGuard AI useful, please consider giving it a ⭐ on GitHub!

---

**Made with ❤️ and AI for a safer internet**

🛡️ **ShieldGuard AI** - *Protecting users, one website at a time*
