# ShieldGuard AI - Backend API (Optional)
# FastAPI server for advanced ML predictions

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import json
import uvicorn
from typing import List, Dict

# Initialize FastAPI
app = FastAPI(
    title="ShieldGuard AI API",
    description="Real-time phishing detection API",
    version="1.0.0"
)

# Enable CORS for browser extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ML model
try:
    model = joblib.load('../model/phishing_model.pkl')
    with open('../model/feature_names.json', 'r') as f:
        feature_names = json.load(f)
    print("Model loaded successfully")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None
    feature_names = []

# Request model
class URLAnalysisRequest(BaseModel):
    url: str
    features: Dict

# Response model
class URLAnalysisResponse(BaseModel):
    url: str
    score: int
    riskLevel: str
    prediction: str
    confidence: float
    warnings: List[str]

# Feature extraction (same as in training script)
def extract_url_features(url: str) -> Dict:
    """Extract features from URL"""
    features = {}
    
    # Length features
    features['url_length'] = len(url)
    features['hostname_length'] = len(url.split('/')[2]) if len(url.split('/')) > 2 else 0
    
    # Character counts
    features['dot_count'] = url.count('.')
    features['hyphen_count'] = url.count('-')
    features['underscore_count'] = url.count('_')
    features['slash_count'] = url.count('/')
    features['question_count'] = url.count('?')
    features['equal_count'] = url.count('=')
    features['at_count'] = url.count('@')
    features['ampersand_count'] = url.count('&')
    
    # Boolean features
    features['has_ip'] = 1 if any(char.isdigit() for char in url.split('/')[2]) else 0
    features['has_https'] = 1 if url.startswith('https') else 0
    
    # Suspicious keywords
    suspicious_words = ['verify', 'account', 'update', 'secure', 'login', 'signin', 
                       'banking', 'confirm', 'suspend', 'password']
    features['suspicious_keywords'] = sum(1 for word in suspicious_words if word in url.lower())
    
    return features

# API Endpoints
@app.get("/")
def root():
    """API root endpoint"""
    return {
        "name": "ShieldGuard AI API",
        "version": "1.0.0",
        "status": "active",
        "model_loaded": model is not None
    }

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": model is not None
    }

@app.post("/analyze", response_model=URLAnalysisResponse)
def analyze_url(request: URLAnalysisRequest):
    """Analyze URL for phishing indicators"""
    
    if not model:
        raise HTTPException(status_code=500, detail="ML model not loaded")
    
    try:
        # Extract features
        url_features = extract_url_features(request.url)
        
        # Combine with provided features
        all_features = {**url_features, **request.features}
        
        # Prepare feature vector
        import pandas as pd
        X = pd.DataFrame([all_features])[feature_names]
        
        # Predict
        prediction = model.predict(X)[0]
        probabilities = model.predict_proba(X)[0]
        
        # Calculate results
        is_legitimate = prediction == 1
        confidence = probabilities[1] if is_legitimate else probabilities[0]
        
        # Calculate score (0-100, higher is safer)
        score = int(confidence * 100)
        
        # Determine risk level
        if score >= 80:
            risk_level = "safe"
        elif score >= 50:
            risk_level = "suspicious"
        else:
            risk_level = "dangerous"
        
        # Generate warnings
        warnings = []
        if not all_features.get('has_https', 0):
            warnings.append("Not using secure HTTPS connection")
        if all_features.get('has_ip', 0):
            warnings.append("URL uses IP address instead of domain")
        if all_features.get('suspicious_keywords', 0) > 0:
            warnings.append("Contains suspicious keywords")
        if all_features.get('url_length', 0) > 75:
            warnings.append("Unusually long URL")
        
        return URLAnalysisResponse(
            url=request.url,
            score=score,
            riskLevel=risk_level,
            prediction="legitimate" if is_legitimate else "phishing",
            confidence=float(confidence),
            warnings=warnings
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/batch-analyze")
def batch_analyze(urls: List[str]):
    """Analyze multiple URLs at once"""
    
    if not model:
        raise HTTPException(status_code=500, detail="ML model not loaded")
    
    results = []
    for url in urls:
        try:
            request = URLAnalysisRequest(url=url, features={})
            result = analyze_url(request)
            results.append(result.dict())
        except Exception as e:
            results.append({"url": url, "error": str(e)})
    
    return {"results": results, "total": len(urls)}

# Run server
if __name__ == "__main__":
    print("="*60)
    print("Starting ShieldGuard AI API Server")
    print("="*60)
    print("\nAPI Documentation: http://localhost:8000/docs")
    print("Health Check: http://localhost:8000/health\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
