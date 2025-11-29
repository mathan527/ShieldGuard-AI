# 🚀 QUICK START GUIDE

## Get ShieldGuard AI Running in 5 Minutes!

---

### ⚡ Super Fast Setup

#### Step 1: Load Extension (2 minutes)

1. Open Chrome/Edge browser
2. Type `chrome://extensions/` in the address bar
3. Toggle **"Developer mode"** ON (top-right)
4. Click **"Load unpacked"**
5. Navigate to and select the **`extension`** folder
6. Done! 🎉

#### Step 2: Test It (1 minute)

1. Click the ShieldGuard AI icon 🛡️ in your toolbar
2. Visit any website (try google.com)
3. Click the extension icon again
4. You'll see the safety score!

#### Step 3: See a Warning (1 minute)

Try visiting a URL with suspicious patterns like:
- `http://secure-login-verify.example.com`
- Any site with an IP address instead of domain
- Sites with HTTP (not HTTPS) that have login forms

---

### 📋 What You Get

✅ **Extension files** - Ready to install
✅ **ML training script** - Python code to train your own model
✅ **Backend API** - Optional FastAPI server
✅ **Full documentation** - Everything you need
✅ **VoxDeck prompt** - Ready to generate presentation

---

### 📂 Project Files Overview

```
shieldguard-ai/
├── extension/              ← Load this in Chrome
│   ├── manifest.json       (Extension config)
│   ├── background.js       (Main logic)
│   ├── contentScript.js    (Page scanner)
│   └── popup/              (User interface)
│
├── model/                  ← Train ML model here
│   ├── train_model.py      (Run: python train_model.py)
│   └── requirements.txt    (Dependencies)
│
├── backend/                ← Optional API server
│   ├── main.py             (Run: python main.py)
│   └── requirements.txt    (Dependencies)
│
├── README.md               ← Full documentation
├── INSTALL.md              ← Detailed installation
├── DEVELOPER.md            ← Customization guide
└── VOXDECK_PROMPT.md       ← Presentation generator
```

---

### 🎯 Next Steps

**For Users:**
- ✅ Extension installed
- 📖 Read [README.md](README.md) for details
- 🎨 Replace icon in `extension/assets/` folder

**For Developers:**
- 🤖 Train custom ML model: `cd model && python train_model.py`
- 🔧 Customize detection rules in `background.js`
- 📚 Read [DEVELOPER.md](DEVELOPER.md) for advanced features

**For Presentations:**
- 🎤 Copy [VOXDECK_PROMPT.md](VOXDECK_PROMPT.md) into VoxDeck AI
- 🎨 Generate beautiful slides instantly
- 📊 Present your project professionally

---

### 🆘 Troubleshooting

**Extension won't load?**
- Make sure you selected the `extension` folder, not the root
- Check if Developer mode is enabled

**No safety score showing?**
- Refresh the webpage
- Click extension icon again
- Check console for errors (F12)

**Want to train ML model?**
```powershell
cd model
pip install -r requirements.txt
python train_model.py
```

**Want to run backend API?**
```powershell
cd backend
pip install -r requirements.txt
python main.py
```

---

### 📞 Need Help?

- 📖 Read [INSTALL.md](INSTALL.md) - Detailed installation guide
- 🔧 Read [DEVELOPER.md](DEVELOPER.md) - Customization guide
- 💬 Check the README for troubleshooting
- 🐛 Report issues on GitHub

---

### ✨ Features at a Glance

| Feature | Status |
|---------|--------|
| Real-time URL scanning | ✅ Ready |
| HTML/DOM analysis | ✅ Ready |
| Safety score (0-100) | ✅ Ready |
| Risk level badges | ✅ Ready |
| Full-screen warnings | ✅ Ready |
| Scan history | ✅ Ready |
| ML model training | ✅ Ready |
| Backend API | ✅ Ready (optional) |

---

### 🎉 You're All Set!

**The extension is ready to use RIGHT NOW!**

No compilation, no build steps, no configuration needed.

Just load it and start browsing safely! 🛡️

---

**Questions? Check the other documentation files:**
- [README.md](README.md) - Complete overview
- [INSTALL.md](INSTALL.md) - Step-by-step installation
- [DEVELOPER.md](DEVELOPER.md) - Customization & development
- [VOXDECK_PROMPT.md](VOXDECK_PROMPT.md) - Presentation generation

---

**Happy browsing! Stay safe online! 🛡️**
