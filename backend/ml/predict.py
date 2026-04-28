"""
TruthLens AI - Enhanced Prediction with Explainability
Predicts if news is Fake or Real with detailed explanations
"""

import sys
import json
import re
import joblib

# ============================================================
# TEXT CLEANING FUNCTION (MUST MATCH train_model.py)
# ============================================================
def clean_text(text):
    """
    Clean text using the same method as training
    """
    if not isinstance(text, str):
        return ""
    
    text = text.lower()
    text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
    text = re.sub(r'\S+@\S+', '', text)
    text = re.sub(r'[^a-z\s]', '', text)
    text = ' '.join(text.split())
    
    return text

# ============================================================
# WORD DETECTION FUNCTIONS
# ============================================================
def find_sensational_words(text):
    """
    Detect sensational/suspicious words commonly found in fake news
    """
    sensational_words = [
        'shocking', 'secret', 'miracle', 'leaked', 'exclusive', 
        'unbelievable', 'viral', 'rumor', 'exposed', 'hidden', 
        'cure', 'breakthrough', 'discovered', 'revealed', 'banned',
        'shocking truth', 'mind blowing', 'you wont believe',
        'doctors hate', 'this one trick', 'click here', 'must read'
    ]
    
    found_words = []
    text_lower = text.lower()
    
    for word in sensational_words:
        if word in text_lower:
            found_words.append(word)
    
    return found_words

def find_credibility_words(text):
    """
    Detect credibility/authority words commonly found in real news
    """
    credibility_words = [
        'official', 'ministry', 'government', 'research', 'university',
        'report', 'announced', 'according', 'commission', 'agency',
        'said', 'stated', 'confirmed', 'published', 'study',
        'scientists', 'researchers', 'experts', 'spokesman', 'official'
    ]
    
    found_words = []
    text_lower = text.lower()
    
    for word in credibility_words:
        if word in text_lower:
            found_words.append(word)
    
    return found_words

def calculate_ai_generated_score(text):
    """
    Detect AI-generated text patterns using simple heuristics
    Returns score from 0 to 100
    """
    score = 0
    text_lower = text.lower()
    
    # Generic transition words (commonly overused in AI text)
    transition_phrases = [
        'in conclusion', 'it is important to note', 'moreover',
        'furthermore', 'additionally', 'in summary', 'to begin with',
        'indeed', 'thus', 'therefore', 'however', 'nevertheless',
        'on the other hand', 'in fact', 'as a matter of fact'
    ]
    
    transition_count = sum(1 for phrase in transition_phrases if phrase in text_lower)
    score += min(transition_count * 3, 20)  # Max 20 points
    
    # Polished structure indicators
    paragraphs = text.split('\n\n')
    if len(paragraphs) > 1:
        score += 5  # Multiple well-separated paragraphs
    
    # Lack of specific details (numbers, dates, names)
    has_numbers = bool(re.search(r'\d+', text))
    has_quotes = '"' in text or "'" in text
    has_specific_location = bool(re.search(r'\b(?:street|avenue|boulevard|road|city|town|state|country)\b', text_lower))
    
    if not has_numbers:
        score += 10
    if not has_quotes:
        score += 8
    if not has_specific_location:
        score += 7
    
    # Generic phrases (signs of AI generation)
    generic_phrases = [
        'it was a beautiful day', 'the weather was nice',
        'the event was successful', 'the meeting was productive',
        'the project was completed', 'the team worked together'
    ]
    
    generic_count = sum(1 for phrase in generic_phrases if phrase in text_lower)
    score += min(generic_count * 5, 15)  # Max 15 points
    
    # Overly formal tone indicators
    formal_markers = ['hereby', 'thereof', 'whereupon', 'henceforth']
    formal_count = sum(1 for marker in formal_markers if marker in text_lower)
    score += min(formal_count * 3, 10)  # Max 10 points
    
    # Extremely polished text (repeating structure)
    sentences = re.split(r'[.!?]+', text)
    if len(sentences) > 2:
        avg_length = sum(len(s.split()) for s in sentences) / len(sentences)
        # Very consistent sentence length suggests AI
        if 8 < avg_length < 15:
            score += 8
    
    # Cap score at 100
    return min(score, 100)

def generate_explanation(prediction, sensational_words, credibility_words, ai_score):
    """
    Generate human-readable explanation for the prediction
    """
    explanation = []
    
    if prediction == "Fake":
        if sensational_words:
            words_str = ', '.join(sensational_words[:3])
            explanation.append(f"Contains sensational language: {words_str}")
        
        if not credibility_words:
            explanation.append("Lacks credible sources or official references")
        
        if ai_score > 60:
            explanation.append(f"Text shows AI-generated patterns (score: {ai_score}/100)")
        
        if not explanation:
            explanation.append("ML model detected fake news writing patterns")
    
    else:  # Real
        if credibility_words:
            words_str = ', '.join(credibility_words[:3])
            explanation.append(f"Contains credible sources: {words_str}")
        
        if sensational_words:
            words_str = ', '.join(sensational_words[:2])
            explanation.append(f"Note: Some sensational language detected: {words_str}")
        
        if ai_score > 70:
            explanation.append(f"Warning: Possible AI-generated content (score: {ai_score}/100)")
        
        if not explanation:
            explanation.append("Content pattern appears credible")
    
    return explanation

# ============================================================
# LOAD MODEL AND MAKE PREDICTION
# ============================================================
try:
    # Get input text from command line
    input_text = sys.argv[1]
    
    # Load trained model and vectorizer
    model = joblib.load("model.pkl")
    vectorizer = joblib.load("vectorizer.pkl")
    
    # Clean input text using same method as training
    cleaned_text = clean_text(input_text)
    
    # Transform text using trained vectorizer
    X = vectorizer.transform([cleaned_text])
    
    # Get prediction
    prediction = model.predict(X)[0]
    
    # Get prediction probabilities
    probabilities = model.predict_proba(X)[0]
    confidence = round(max(probabilities) * 100, 2)
    
    # ============================================================
    # EXPLAINABILITY FEATURES
    # ============================================================
    
    # Find suspicious and credible words
    sensational_words = find_sensational_words(input_text)
    credibility_words = find_credibility_words(input_text)
    
    # Calculate credibility score
    if prediction == "Fake":
        credibility_score = 100 - confidence
    else:
        credibility_score = confidence
    
    # Calculate AI-generated score
    ai_generated_score = calculate_ai_generated_score(input_text)
    
    # Generate explanation
    explanation = generate_explanation(prediction, sensational_words, credibility_words, ai_generated_score)
    
    # ============================================================
    # BUILD RESULT JSON
    # ============================================================
    result = {
        "prediction": prediction,
        "confidence": confidence,
        "credibilityScore": credibility_score,
        "suspiciousWords": sensational_words,
        "credibilityWords": credibility_words,
        "explanation": explanation,
        "aiGeneratedScore": ai_generated_score
    }
    
    # Return JSON result
    print(json.dumps(result))

except Exception as e:
    # Return error in JSON format
    error_result = {
        "error": str(e),
        "prediction": None,
        "confidence": 0,
        "credibilityScore": 0,
        "suspiciousWords": [],
        "credibilityWords": [],
        "explanation": ["Error processing text"],
        "aiGeneratedScore": 0
    }
    print(json.dumps(error_result))