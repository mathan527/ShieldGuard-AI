// ShieldGuard AI - Content Script
// Extracts page features and sends to background for analysis

(function() {
  'use strict';
  
  // Prevent multiple injections
  if (window.shieldguardInitialized) {
    return;
  }
  window.shieldguardInitialized = true;
  
  console.log("ShieldGuard AI content script loaded");
  
  // Wait for page to fully load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scanPage);
  } else {
    // Add small delay to ensure page is ready
    setTimeout(scanPage, 500);
  }
  
  function scanPage() {
    try {
      // Extract DOM features
      const features = extractDomFeatures();
      
      // Get page HTML (limited to prevent performance issues)
      const html = document.documentElement.innerHTML.substring(0, 50000);
      
      // Send to background for analysis
      chrome.runtime.sendMessage({
        action: "scan_page",
        url: window.location.href,
        html: html,
        features: features
      }, (response) => {
        if (response && response.riskLevel === 'dangerous') {
          // Show inline warning for dangerous sites
          showInlineWarning(response);
        }
      });
    } catch (error) {
      console.error("ShieldGuard AI scan error:", error);
    }
  }
  
  // Extract features from DOM
  function extractDomFeatures() {
    const features = {
      // Form analysis
      formCount: document.forms.length,
      hasPasswordField: false,
      hasHiddenFields: false,
      
      // Iframe analysis
      iframeCount: document.querySelectorAll('iframe').length,
      hasSuspiciousIframe: false,
      
      // Script analysis
      externalScriptCount: 0,
      
      // Input fields
      inputCount: document.querySelectorAll('input').length
    };
    
    // Check for password fields
    const passwordFields = document.querySelectorAll('input[type="password"]');
    features.hasPasswordField = passwordFields.length > 0;
    
    // Check for hidden fields
    const hiddenFields = document.querySelectorAll('input[type="hidden"]');
    features.hasHiddenFields = hiddenFields.length > 0;
    
    // Analyze iframes
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      const src = iframe.src || '';
      const currentDomain = window.location.hostname;
      
      // Check if iframe is from different domain
      if (src && !src.includes(currentDomain) && src.startsWith('http')) {
        features.hasSuspiciousIframe = true;
      }
    });
    
    // Count external scripts
    const scripts = document.querySelectorAll('script[src]');
    const currentDomain = window.location.hostname;
    scripts.forEach(script => {
      const src = script.src || '';
      if (!src.includes(currentDomain)) {
        features.externalScriptCount++;
      }
    });
    
    return features;
  }
  
  // Show inline warning overlay
  function showInlineWarning(analysisResult) {
    // Check if warning already exists
    if (document.getElementById('shieldguard-warning')) return;
    
    // Create warning overlay
    const overlay = document.createElement('div');
    overlay.id = 'shieldguard-warning';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.95);
      z-index: 999999;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;
    
    // Create warning content
    const content = document.createElement('div');
    content.style.cssText = `
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px;
      border-radius: 20px;
      max-width: 600px;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    `;
    
    content.innerHTML = `
      <div style="font-size: 80px; margin-bottom: 20px;">🛡️</div>
      <h1 style="color: white; font-size: 32px; margin: 0 0 15px 0; font-weight: 700;">
        ShieldGuard AI Warning
      </h1>
      <div style="background: rgba(244, 67, 54, 0.9); color: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
        <div style="font-size: 48px; font-weight: 700; margin-bottom: 10px;">
          ${analysisResult.score}/100
        </div>
        <div style="font-size: 18px; font-weight: 600;">DANGER LEVEL: HIGH</div>
      </div>
      <p style="color: white; font-size: 18px; line-height: 1.6; margin: 20px 0;">
        This website shows strong indicators of being a <strong>phishing site</strong> or malicious webpage.
      </p>
      <div style="background: rgba(255, 255, 255, 0.1); padding: 20px; border-radius: 10px; margin: 20px 0; text-align: left;">
        <div style="color: white; font-weight: 600; margin-bottom: 10px;">⚠️ Detected Issues:</div>
        ${analysisResult.warnings.map(w => `
          <div style="color: #ffeb3b; font-size: 14px; margin: 5px 0;">• ${w}</div>
        `).join('')}
      </div>
      <div style="display: flex; gap: 15px; justify-content: center; margin-top: 30px;">
        <button id="shieldguard-goback" style="
          background: #f44336;
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        ">
          ← Go Back (Recommended)
        </button>
        <button id="shieldguard-proceed" style="
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 2px solid white;
          padding: 15px 30px;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        ">
          Proceed Anyway (Risky)
        </button>
      </div>
      <p style="color: rgba(255, 255, 255, 0.7); font-size: 12px; margin-top: 20px;">
        Protected by ShieldGuard AI
      </p>
    `;
    
    overlay.appendChild(content);
    document.body.appendChild(overlay);
    
    // Add button functionality
    document.getElementById('shieldguard-goback').addEventListener('click', () => {
      window.history.back();
    });
    
    document.getElementById('shieldguard-proceed').addEventListener('click', () => {
      overlay.remove();
    });
    
    // Hover effects
    const buttons = content.querySelectorAll('button');
    buttons.forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        btn.style.transform = 'scale(1.05)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'scale(1)';
      });
    });
  }
  
  // Disable dynamic monitoring to prevent multiple scans
  // Users can manually rescan if needed
  
})();
