# TruthLens AI - Improvements & Enhancements

## Overview
This document outlines all the improvements made to the TruthLens AI fake news detection system to make it more accurate, explainable, and feature-rich.

## 🔧 Major Changes

### 1. **Backend - ML Model Training** (`backend/ml/train_model.py`)

#### Before
- Used hardcoded example data (only 20 samples)
- No proper text cleaning
- Limited vectorization

#### After ✅
- **Loads actual datasets**: `Fake.csv` and `True.csv` from backend/ml folder
- **Proper text cleaning**:
  - Removes URLs and email addresses
  - Removes special characters and punctuation
  - Removes numbers
  - Converts to lowercase
  - Removes extra whitespace
- **Advanced TF-IDF Vectorization**:
  - max_features: 10,000
  - ngram_range: (1,2) - unigrams and bigrams
  - Removes English stopwords
  - min_df=2, max_df=0.95
- **Train/Test Split**: 80/20 with stratification
- **Performance Metrics**:
  - Training accuracy
  - Testing accuracy
  - Classification report
  - Confusion matrix
- **Proper Model Export**: Uses joblib to save model.pkl and vectorizer.pkl

**How to run**:
```bash
cd backend/ml
python train_model.py
```

---

### 2. **Backend - Enhanced Prediction** (`backend/ml/predict.py`)

#### New Features ✅

#### a) **Sensational Word Detection**
Detects common words found in fake news:
- shocking, secret, miracle, leaked, exclusive, unbelievable, viral, rumor, exposed, hidden, cure, breakthrough, discovered, revealed, banned, etc.

#### b) **Credibility Word Detection**
Detects words indicating credible sources:
- official, ministry, government, research, university, report, announced, according, commission, agency, said, stated, confirmed, published, study, scientists, researchers, experts, spokesman

#### c) **AI-Generated Content Detection**
Calculates AI-generated score (0-100) based on heuristics:
- **Transition phrases**: Generic phrases like "in conclusion", "it is important to note", "moreover", "furthermore"
- **Polished structure**: Well-separated paragraphs
- **Lack of specific details**: Missing numbers, quotes, locations
- **Generic phrases**: Common AI patterns
- **Overly formal tone**: Marks like "hereby", "thereof"
- **Consistent sentence length**: Suggests AI generation

#### d) **Credibility Score Calculation**
```
For Fake: credibilityScore = 100 - confidence
For Real: credibilityScore = confidence
```

#### Output JSON
```json
{
  "prediction": "Fake",
  "confidence": 85.5,
  "credibilityScore": 14.5,
  "suspiciousWords": ["shocking", "miracle"],
  "credibilityWords": [],
  "explanation": [
    "Contains sensational language: shocking, miracle",
    "Lacks credible sources or official references"
  ],
  "aiGeneratedScore": 32
}
```

---

### 3. **Database Schema Update** (`backend/models/NewsCheck.js`)

#### New Fields Added
```javascript
{
  aiGeneratedScore: Number,      // 0-100 score
  explanation: [String],          // Array of explanation points
  credibilityWords: [String],     // Words indicating credibility
  reasons: [String]               // For backward compatibility
}
```

---

### 4. **Backend Controller Enhancement** (`backend/controllers/newsController.js`)

#### Improvements ✅
- Handles new prediction output fields
- Parses credibilityWords from predict.py
- Saves aiGeneratedScore to MongoDB
- Enhanced error handling with detailed logging
- Returns all new fields to frontend
- **Enhanced Stats Endpoint** includes:
  - Average confidence
  - Average credibility score
  - Average AI-generated score
  - Category breakdown

#### New Response Fields
```json
{
  "success": true,
  "prediction": "Real",
  "confidence": 92.5,
  "credibilityScore": 92.5,
  "category": "Technology",
  "suspiciousWords": [],
  "credibilityWords": ["research", "university"],
  "explanation": ["Contains credible sources: research, university"],
  "aiGeneratedScore": 15,
  "id": "..."
}
```

---

### 5. **Frontend React Component** (`frontend/src/App.jsx`)

#### Major Improvements ✅

**a) Enhanced Result Display**
- Shows both Fake/Real prediction with confidence
- Displays credibility score with visual progress bar
- Shows AI-generated content score with warning
- Displays sensational and credibility words separately
- Shows detailed explanation points
- Visual indicators for different predictions

**b) Improved Statistics Dashboard**
- Total checks, fake/real counts
- Average confidence, credibility, AI-generated scores
- Category breakdown
- Responsive grid layout

**c) Better History Display**
- Shows prediction summary
- Displays explanation preview
- Shows all key metrics
- AI-generated warning badge when applicable

**d) Enhanced User Experience**
- Better error handling
- Loading states with feedback
- Confirmation dialogs for deletions
- Responsive design for all devices
- Smooth transitions and animations
- Color-coded predictions and metrics

---

### 6. **Frontend Styling** (`frontend/src/App.css`)

#### New Styles ✅
- **Score boxes** with animated progress bars
- **Word tags** with different colors (suspicious vs credible)
- **Explanation section** with checkmark bullets
- **AI warning** section with orange highlight
- **Category breakdown** grid
- **Enhanced history cards** with preview explanations
- **Responsive design** for mobile, tablet, desktop
- **Smooth animations** and transitions
- **Color-coded sections** for easy scanning
- **Modern glassmorphism** effects

---

## 📊 Data Flow Diagram

```
User Input (Title + Content)
        ↓
Node.js Controller
        ↓
Python predict.py
├── Clean text
├── TF-IDF transform
├── ML model prediction
├── Find sensational words
├── Find credibility words
├── Calculate AI-generated score
└── Generate explanation
        ↓
MongoDB Save (all fields)
        ↓
React Frontend Display
└── Show all results with visualizations
```

---

## 🚀 How to Use

### 1. **Train the Model**

```bash
# Navigate to ML directory
cd backend/ml

# Run training script
python train_model.py
```

**Output**: 
- model.pkl (trained classifier)
- vectorizer.pkl (fitted TF-IDF vectorizer)
- Accuracy, precision, recall metrics
- Confusion matrix

### 2. **Start Backend**

```bash
# Install dependencies
cd backend
npm install

# Start server
npm start
# Server runs on http://localhost:5000
```

### 3. **Start Frontend**

```bash
# Install dependencies
cd frontend
npm install

# Run development server
npm run dev
# Frontend runs on http://localhost:5173 (or as shown in terminal)
```

### 4. **Make Predictions**

1. Open frontend in browser
2. Enter article title and content
3. Click "Analyze Credibility"
4. View results with:
   - Fake/Real prediction
   - Confidence percentage
   - Credibility score
   - Sensational/Credible words
   - Detailed explanation
   - AI-generated score

---

## 📈 Available API Endpoints

### POST `/api/news/predict`
Analyze a news article

**Request**:
```json
{
  "title": "Article Title",
  "content": "Full article text..."
}
```

**Response**:
```json
{
  "success": true,
  "prediction": "Real",
  "confidence": 92.5,
  "credibilityScore": 92.5,
  "category": "Technology",
  "suspiciousWords": [],
  "credibilityWords": ["research"],
  "explanation": ["Contains credible sources"],
  "aiGeneratedScore": 15,
  "id": "..."
}
```

### GET `/api/news/history`
Get all predictions

### GET `/api/news/stats`
Get statistics

**Response**:
```json
{
  "success": true,
  "totalChecks": 25,
  "fakeCount": 8,
  "realCount": 17,
  "fakePercentage": 32,
  "realPercentage": 68,
  "categoryBreakdown": [...],
  "averages": {
    "confidence": 85,
    "credibility": 68,
    "aiGenerated": 35
  }
}
```

### DELETE `/api/news/history/:id`
Delete a prediction record

---

## 🎯 ML Model Performance

The model trains on your Fake.csv and True.csv datasets with:
- **Preprocessing**: Text cleaning, URL removal, punctuation removal
- **Vectorization**: TF-IDF with 10,000 features and bigrams
- **Classifier**: Logistic Regression
- **Metrics**: Accuracy, Precision, Recall, F1-score, Confusion Matrix

Expected accuracy improves with:
1. More training data (larger CSV files)
2. Better data quality (clean, well-labeled examples)
3. Feature engineering (domain-specific keywords)

---

## 🔍 Explainability Features

### Why This Prediction?

The system explains predictions through:

1. **Sensational Language**
   - "Contains sensational language: shocking, miracle"

2. **Credible Sources**
   - "Contains credible sources: research, university"

3. **AI-Generated Content**
   - "Possible AI-generated content (score: 65/100)"

4. **General Patterns**
   - "ML model detected fake news writing patterns"

---

## ⚙️ Configuration Options

### train_model.py
```python
# Modify these for different results:
max_features=10000        # Number of features to use
ngram_range=(1, 2)        # (1,1) for unigrams, (1,2) for bigrams, etc.
test_size=0.2             # Train/test split ratio
random_state=42           # For reproducibility
```

### predict.py
Sensational and credible words lists can be modified:
```python
sensational_words = [
    'shocking', 'secret', 'miracle', ...
]

credibility_words = [
    'official', 'ministry', 'government', ...
]
```

---

## 📝 Environment Variables

Create `.env` file in backend:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/truthlens
NODE_ENV=development
```

---

## 🐛 Troubleshooting

### Model not loading
- Ensure `model.pkl` and `vectorizer.pkl` exist in `backend/ml/`
- Run `python train_model.py` again

### Python errors
- Install required packages: `pip install pandas scikit-learn joblib`
- Check Python version: Python 3.7+

### MongoDB connection issues
- Ensure MongoDB is running
- Check MONGO_URI in .env

### Frontend not showing results
- Check browser console for errors
- Verify backend is running on port 5000
- Check CORS settings

---

## 🔐 Security Notes

- Predictions are for reference only
- Always verify with multiple sources
- Consider false positives and negatives
- ML models can be biased based on training data

---

## 📚 Further Improvements

Consider adding:
1. **User authentication**
2. **Advanced NLP** (BERT, GPT-2 detection)
3. **Real-time fact-checking API integration**
4. **Image and video verification**
5. **Source credibility scoring**
6. **Multi-language support**
7. **Advanced visualization dashboard**
8. **A/B testing framework**

---

## 📄 Files Modified

- ✅ backend/ml/train_model.py
- ✅ backend/ml/predict.py
- ✅ backend/models/NewsCheck.js
- ✅ backend/controllers/newsController.js
- ✅ frontend/src/App.jsx
- ✅ frontend/src/App.css

---

## 🎓 Learning Resources

- [Scikit-learn Documentation](https://scikit-learn.org/)
- [TF-IDF Vectorization](https://en.wikipedia.org/wiki/Tf%E2%80%93idf)
- [Fake News Detection Research](https://arxiv.org)
- [React Documentation](https://react.dev/)

---

**Version**: 2.0 (Enhanced with Explainability)
**Last Updated**: April 2026
**Status**: Ready for Production

---

For questions or issues, check the code comments for detailed explanations!
