# ShieldGuard AI - Machine Learning Model Training
# Train a phishing detection model using Random Forest

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib
import json

# Feature extraction functions
def extract_url_features(url):
    """Extract features from a URL"""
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

# Create sample dataset
def create_sample_dataset():
    """Create a sample dataset for training"""
    
    # Legitimate URLs (label = 1)
    legitimate_urls = [
        'https://www.google.com',
        'https://www.github.com',
        'https://www.microsoft.com',
        'https://www.amazon.com',
        'https://www.wikipedia.org',
        'https://www.stackoverflow.com',
        'https://www.reddit.com',
        'https://www.linkedin.com',
        'https://www.twitter.com',
        'https://www.facebook.com',
        'https://www.youtube.com',
        'https://www.apple.com',
        'https://www.netflix.com',
        'https://www.spotify.com',
        'https://www.dropbox.com'
    ]
    
    # Phishing URLs (label = 0)
    phishing_urls = [
        'http://secure-login-verify.account-update.com',
        'http://192.168.1.1/banking/login.php',
        'https://www.paypaI.com/signin',  # Note: Capital I instead of l
        'http://account-verify-secure.xyz/update',
        'http://login-microsoft-account.ml',
        'http://secure.amazon-update-billing.tk',
        'http://verify-your-account.now.cc',
        'http://suspended-account-restore.info',
        'http://confirm-identity-secure.online',
        'http://update-payment-method.site',
        'http://security-alert-action-required.live',
        'http://verify-account-suspended.club',
        'http://urgent-security-update.xyz',
        'http://confirm-your-identity-now.ml',
        'http://account-locked-verify.tk'
    ]
    
    # Extract features
    data = []
    
    for url in legitimate_urls:
        features = extract_url_features(url)
        features['label'] = 1  # Legitimate
        data.append(features)
    
    for url in phishing_urls:
        features = extract_url_features(url)
        features['label'] = 0  # Phishing
        data.append(features)
    
    return pd.DataFrame(data)

# Train the model
def train_model():
    """Train the phishing detection model"""
    
    print("Creating dataset...")
    df = create_sample_dataset()
    
    # Save dataset
    df.to_csv('dataset/phishing_dataset.csv', index=False)
    print(f"Dataset saved with {len(df)} samples")
    
    # Prepare features and labels
    X = df.drop('label', axis=1)
    y = df['label']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\nTraining samples: {len(X_train)}")
    print(f"Testing samples: {len(X_test)}")
    
    # Train Random Forest
    print("\nTraining Random Forest model...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\n{'='*50}")
    print(f"Model Accuracy: {accuracy * 100:.2f}%")
    print(f"{'='*50}")
    
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Phishing', 'Legitimate']))
    
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\nTop 10 Important Features:")
    print(feature_importance.head(10))
    
    # Save model
    joblib.dump(model, 'phishing_model.pkl')
    print("\nModel saved as 'phishing_model.pkl'")
    
    # Save feature names
    with open('feature_names.json', 'w') as f:
        json.dump(list(X.columns), f)
    print("Feature names saved as 'feature_names.json'")
    
    return model

# Test the model
def test_url(model, url):
    """Test a single URL"""
    features = extract_url_features(url)
    
    # Load feature names
    with open('feature_names.json', 'r') as f:
        feature_names = json.load(f)
    
    # Create feature vector
    X = pd.DataFrame([features])[feature_names]
    
    # Predict
    prediction = model.predict(X)[0]
    probability = model.predict_proba(X)[0]
    
    result = "Legitimate" if prediction == 1 else "Phishing"
    confidence = probability[1] if prediction == 1 else probability[0]
    
    print(f"\nURL: {url}")
    print(f"Prediction: {result}")
    print(f"Confidence: {confidence * 100:.2f}%")
    
    return result, confidence

if __name__ == "__main__":
    print("="*60)
    print("ShieldGuard AI - Phishing Detection Model Training")
    print("="*60)
    
    # Train model
    model = train_model()
    
    # Test with sample URLs
    print("\n" + "="*60)
    print("Testing Model with Sample URLs")
    print("="*60)
    
    test_urls = [
        "https://www.google.com",
        "http://secure-login-verify.account-update.com",
        "https://www.github.com/user/repo",
        "http://192.168.1.1/banking/login.php"
    ]
    
    for url in test_urls:
        test_url(model, url)
    
    print("\n" + "="*60)
    print("Training Complete!")
    print("="*60)
