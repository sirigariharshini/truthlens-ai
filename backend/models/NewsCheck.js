const mongoose = require("mongoose");

const newsCheckSchema = new mongoose.Schema(
  {
    // Article information
    title: String,
    content: String,
    
    // Main prediction
    prediction: String,              // "Fake" or "Real"
    confidence: Number,              // 0-100
    credibilityScore: Number,        // 0-100
    
    // Metadata
    category: String,                // Politics, Health, Finance, etc.
    
    // Suspicious/Credible language analysis
    suspiciousWords: [String],       // Sensational words found
    credibilityWords: [String],      // Authority words found
    
    // Explanation and details
    explanation: [String],           // Array of explanation points
    reasons: [String],               // Legacy field for backward compatibility
    
    // AI-generated content score
    aiGeneratedScore: Number,        // 0-100 score for AI generation probability
    
    // Timestamps
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("NewsCheck", newsCheckSchema);