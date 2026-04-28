"""
TruthLens AI - Advanced Fake News Detection Model Training
Trains a classifier using Fake.csv and True.csv datasets
"""

import pandas as pd
import numpy as np
import re
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import warnings
warnings.filterwarnings('ignore')

# ============================================================
# TEXT CLEANING FUNCTION
# ============================================================
def clean_text(text):
    """
    Clean text by removing URLs, punctuation, numbers, extra spaces
    and converting to lowercase.
    
    Args:
        text: Raw text string
        
    Returns:
        Cleaned text string
    """
    if not isinstance(text, str):
        return ""
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove URLs
    text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
    
    # Remove email addresses
    text = re.sub(r'\S+@\S+', '', text)
    
    # Remove special characters and punctuation, keep only letters and spaces
    text = re.sub(r'[^a-z\s]', '', text)
    
    # Remove extra whitespace
    text = ' '.join(text.split())
    
    return text

# ============================================================
# LOAD AND PREPARE DATASET
# ============================================================
print("Loading datasets...")

# Load both CSV files
fake_df = pd.read_csv("Fake.csv")
true_df = pd.read_csv("True.csv")

print(f"Fake news samples: {len(fake_df)}")
print(f"True news samples: {len(true_df)}")

# Add labels
fake_df['label'] = 'Fake'
true_df['label'] = 'Real'

# Combine datasets
df = pd.concat([fake_df, true_df], ignore_index=True)

# Combine title and text columns for comprehensive text
# Handle cases where columns might have different names
title_col = 'title' if 'title' in df.columns else 'Title'
text_col = 'text' if 'text' in df.columns else 'Text'

if title_col in df.columns and text_col in df.columns:
    df['content'] = df[title_col].fillna('') + ' ' + df[text_col].fillna('')
else:
    # Fallback: use first text column available
    text_cols = [col for col in df.columns if col.lower() in ['title', 'text']]
    if len(text_cols) > 0:
        df['content'] = df[text_cols[0]].fillna('')
    else:
        raise ValueError("Cannot find title or text column in dataset")

# ============================================================
# CLEAN TEXT
# ============================================================
print("Cleaning text data...")
df['content'] = df['content'].apply(clean_text)

# Remove any empty strings
df = df[df['content'].str.len() > 0].reset_index(drop=True)

print(f"Total samples after cleaning: {len(df)}")
print(f"Average text length: {df['content'].str.len().mean():.0f} characters")

# ============================================================
# FEATURE EXTRACTION WITH TF-IDF
# ============================================================
print("\nExtracting features with TF-IDF...")

vectorizer = TfidfVectorizer(
    max_features=10000,           # Limit to top 10000 features
    ngram_range=(1, 2),           # Include unigrams and bigrams
    stop_words='english',         # Remove common English words
    min_df=2,                     # Ignore terms that appear in less than 2 documents
    max_df=0.95                   # Ignore terms that appear in more than 95% of documents
)

X = vectorizer.fit_transform(df['content'])
y = df['label']

print(f"Feature matrix shape: {X.shape}")
print(f"Vocabulary size: {len(vectorizer.get_feature_names_out())}")

# ============================================================
# TRAIN/TEST SPLIT
# ============================================================
print("\nSplitting data into train/test sets...")

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"Training samples: {len(X_train)}")
print(f"Testing samples: {len(X_test)}")

# ============================================================
# TRAIN MODEL
# ============================================================
print("\nTraining Logistic Regression model...")

model = LogisticRegression(
    max_iter=1000,
    random_state=42,
    verbose=0
)

model.fit(X_train, y_train)

# ============================================================
# EVALUATE MODEL
# ============================================================
print("\n" + "="*60)
print("MODEL EVALUATION")
print("="*60)

# Training accuracy
y_train_pred = model.predict(X_train)
train_accuracy = accuracy_score(y_train, y_train_pred)
print(f"\nTraining Accuracy: {train_accuracy:.4f} ({train_accuracy*100:.2f}%)")

# Testing accuracy
y_test_pred = model.predict(X_test)
test_accuracy = accuracy_score(y_test, y_test_pred)
print(f"Testing Accuracy: {test_accuracy:.4f} ({test_accuracy*100:.2f}%)")

# Classification Report
print("\nClassification Report:")
print(classification_report(y_test, y_test_pred, target_names=['Fake', 'Real']))

# Confusion Matrix
cm = confusion_matrix(y_test, y_test_pred)
print("Confusion Matrix:")
print(cm)
print("\n(Rows: True labels, Columns: Predicted labels)")
print(f"True Negatives (Correctly predicted Fake): {cm[0][0]}")
print(f"False Positives (Real predicted as Fake): {cm[0][1]}")
print(f"False Negatives (Fake predicted as Real): {cm[1][0]}")
print(f"True Positives (Correctly predicted Real): {cm[1][1]}")

# ============================================================
# SAVE MODEL AND VECTORIZER
# ============================================================
print("\n" + "="*60)
print("SAVING MODEL AND VECTORIZER")
print("="*60)

joblib.dump(model, 'model.pkl')
joblib.dump(vectorizer, 'vectorizer.pkl')

print("✓ model.pkl saved successfully")
print("✓ vectorizer.pkl saved successfully")

print("\n" + "="*60)
print("TRAINING COMPLETE!")
print("="*60)