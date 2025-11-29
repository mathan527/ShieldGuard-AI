# ShieldGuard AI - Installation Guide

## Quick Start (5 Minutes)

### Step 1: Get the Extension Files

**Option A: Download ZIP**
1. Download this project as ZIP
2. Extract to a folder on your computer

**Option B: Clone with Git**
```powershell
git clone https://github.com/yourusername/shieldguard-ai.git
cd shieldguard-ai
```

---

### Step 2: Install in Chrome/Edge

1. **Open Extensions Page**
   - Chrome: Type `chrome://extensions/` in address bar
   - Edge: Type `edge://extensions/` in address bar
   - Or click: Menu → Extensions → Manage Extensions

2. **Enable Developer Mode**
   - Look for toggle switch in top-right corner
   - Click to enable

3. **Load Extension**
   - Click "Load unpacked" button
   - Navigate to the `extension` folder inside the project
   - Select the folder and click "Select Folder"

4. **Pin Extension (Optional)**
   - Click puzzle icon in browser toolbar
   - Find "ShieldGuard AI"
   - Click pin icon to keep it visible

---

### Step 3: Test It Out

1. Visit any website (e.g., google.com)
2. Click the ShieldGuard AI icon 🛡️
3. You should see:
   - Safety score meter
   - Risk level badge
   - Website details

**Test with a suspicious URL pattern:**
Try visiting: `http://secure-login-verify.example.com` (fake example)
You should see warnings and a lower safety score.

---

## Advanced Setup (Optional)

### Train Custom ML Model

If you want better accuracy with your own training data:

1. **Install Python** (if not installed)
   - Download from: https://www.python.org/downloads/
   - Make sure to check "Add Python to PATH"

2. **Install Dependencies**
   ```powershell
   cd model
   pip install -r requirements.txt
   ```

3. **Train Model**
   ```powershell
   python train_model.py
   ```

4. **Files Created:**
   - `phishing_model.pkl` - Your trained model
   - `feature_names.json` - Feature list
   - `dataset/phishing_dataset.csv` - Training data

---

### Run Backend API (Optional)

For remote predictions and team deployments:

1. **Install Dependencies**
   ```powershell
   cd backend
   pip install -r requirements.txt
   ```

2. **Start Server**
   ```powershell
   python main.py
   ```

3. **Access API:**
   - API: http://localhost:8000
   - Docs: http://localhost:8000/docs
   - Health: http://localhost:8000/health

4. **Test API:**
   ```powershell
   curl http://localhost:8000/health
   ```

---

## Troubleshooting

### Extension Not Loading

**Problem:** "Manifest file is missing or unreadable"
- **Solution:** Make sure you selected the `extension` folder, not the root folder

**Problem:** Extension icon doesn't appear
- **Solution:** Click the puzzle icon and pin ShieldGuard AI

### Extension Not Working

**Problem:** No safety score shown
- **Solution:** 
  1. Refresh the webpage
  2. Click extension icon again
  3. Check if site is a browser internal page (chrome://)

**Problem:** Can't analyze certain sites
- **Solution:** Browser internal pages (chrome://, about:) cannot be analyzed

### Python/ML Issues

**Problem:** `pip` command not found
- **Solution:** Reinstall Python and check "Add to PATH"

**Problem:** Module not found errors
- **Solution:** 
  ```powershell
  pip install --upgrade pip
  pip install -r requirements.txt
  ```

**Problem:** Model training fails
- **Solution:** Ensure you're in the `model` folder when running commands

### API Issues

**Problem:** Port 8000 already in use
- **Solution:** Change port in `backend/main.py`:
  ```python
  uvicorn.run(app, host="0.0.0.0", port=8001)  # Use different port
  ```

---

## Updating the Extension

When you make changes to the code:

1. Open `chrome://extensions/`
2. Find ShieldGuard AI
3. Click the refresh icon 🔄
4. Or toggle it off and on again

---

## Uninstalling

1. Go to `chrome://extensions/`
2. Find ShieldGuard AI
3. Click "Remove"
4. Confirm deletion

---

## System Requirements

### Minimum:
- Chrome 88+ or Edge 88+
- 100 MB free disk space
- Internet connection (for updates)

### For ML Training:
- Python 3.7+
- 2 GB RAM
- 500 MB free disk space

### For Backend API:
- Python 3.7+
- 1 GB RAM
- Port 8000 available

---

## Next Steps

✅ Extension installed
✅ Working properly

**What to do next:**

1. **Browse safely** - Extension works automatically
2. **Check scan history** - Click "History" in popup
3. **Customize settings** - Edit detection rules in `background.js`
4. **Train better model** - Use larger phishing datasets
5. **Share feedback** - Report issues on GitHub

---

## Need Help?

- 📖 Read the main [README.md](README.md)
- 🐛 [Report issues](https://github.com/yourusername/shieldguard-ai/issues)
- 💬 [Ask questions](https://github.com/yourusername/shieldguard-ai/discussions)

---

**Happy browsing! 🛡️**
