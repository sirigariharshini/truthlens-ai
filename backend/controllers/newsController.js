/**
 * TruthLens AI - News Controller
 * Handles news prediction requests and saves results to MongoDB
 */

const NewsCheck = require("../models/NewsCheck");
const { spawn } = require("child_process");
const path = require("path");

/**
 * Test endpoint to verify API is working
 */
exports.testAPI = (req, res) => {
  res.json({ message: "News API working" });
};

/**
 * Categorize news based on content
 */
function detectCategory(text) {
  text = text.toLowerCase();

  if (text.includes("government") || text.includes("election") || text.includes("minister")) {
    return "Politics";
  }
  if (text.includes("health") || text.includes("cancer") || text.includes("doctor")) {
    return "Health";
  }
  if (text.includes("stock") || text.includes("market") || text.includes("bank")) {
    return "Finance";
  }
  if (text.includes("nasa") || text.includes("space") || text.includes("ai")) {
    return "Technology";
  }
  return "General";
}

/**
 * Main prediction endpoint
 * POST /api/news/predict
 * Accepts: { title, content }
 * Returns: Prediction with explainability features
 */
exports.predictNews = async (req, res) => {
  try {
    const { title, content } = req.body;

    // Validate input
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    // Combine title and content for prediction
    const fullText = `${title} ${content}`;

    // Call Python prediction script
    const pythonScript = path.join(__dirname, "../ml/predict.py");
    const pythonProcess = spawn("python", [pythonScript, fullText], {
      cwd: path.join(__dirname, "../ml"),
    });

    let result = "";
    let error = "";

    // Capture Python script output
    pythonProcess.stdout.on("data", (data) => {
      result += data.toString();
    });

    // Capture Python script errors
    pythonProcess.stderr.on("data", (data) => {
      error += data.toString();
    });

    // Handle process completion
    pythonProcess.on("close", async () => {
      if (error) {
        console.error("Python error:", error);
        return res.status(500).json({
          success: false,
          message: "Python ML error",
          error,
        });
      }

      try {
        // Parse Python script output
        const mlResult = JSON.parse(result);

        // Extract fields from ML result
        const prediction = mlResult.prediction;
        const confidence = mlResult.confidence;
        const credibilityScore = mlResult.credibilityScore;
        const suspiciousWords = mlResult.suspiciousWords || [];
        const credibilityWords = mlResult.credibilityWords || [];
        const explanation = mlResult.explanation || [];
        const aiGeneratedScore = mlResult.aiGeneratedScore || 0;

        // Detect category
        const category = detectCategory(fullText);

        // Create new database record
        const newCheck = new NewsCheck({
          title,
          content,
          prediction,
          confidence,
          credibilityScore,
          category,
          suspiciousWords,
          credibilityWords,
          explanation,
          reasons: explanation, // For backward compatibility
          aiGeneratedScore,
        });

        // Save to MongoDB
        await newCheck.save();

        // Return results to frontend
        res.json({
          success: true,
          prediction,
          confidence,
          credibilityScore,
          category,
          suspiciousWords,
          credibilityWords,
          explanation,
          aiGeneratedScore,
          id: newCheck._id,
        });
      } catch (parseError) {
        console.error("Parse error:", parseError);
        res.status(500).json({
          success: false,
          message: "Error parsing ML results",
          error: parseError.message,
        });
      }
    });
  } catch (error) {
    console.error("Controller error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get prediction history
 * GET /api/news/history
 */
exports.getHistory = async (req, res) => {
  try {
    const data = await NewsCheck.find().sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Delete a prediction record
 * DELETE /api/news/history/:id
 */
exports.deleteHistory = async (req, res) => {
  try {
    await NewsCheck.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Record deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get statistics about predictions
 * GET /api/news/stats
 */
exports.getStats = async (req, res) => {
  try {
    // Count total checks
    const totalChecks = await NewsCheck.countDocuments();
    
    // Count fake vs real
    const fakeCount = await NewsCheck.countDocuments({ prediction: "Fake" });
    const realCount = await NewsCheck.countDocuments({ prediction: "Real" });

    // Calculate percentages
    const fakePercentage = totalChecks === 0 ? 0 : Math.round((fakeCount / totalChecks) * 100);
    const realPercentage = totalChecks === 0 ? 0 : Math.round((realCount / totalChecks) * 100);

    // Get category breakdown
    const categoryBreakdown = await NewsCheck.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate average scores
    const avgStats = await NewsCheck.aggregate([
      {
        $group: {
          _id: null,
          avgConfidence: { $avg: "$confidence" },
          avgCredibility: { $avg: "$credibilityScore" },
          avgAIGenerated: { $avg: "$aiGeneratedScore" },
        },
      },
    ]);

    const avgConfidence = avgStats[0]?.avgConfidence || 0;
    const avgCredibility = avgStats[0]?.avgCredibility || 0;
    const avgAIGenerated = avgStats[0]?.avgAIGenerated || 0;

    res.json({
      success: true,
      totalChecks,
      fakeCount,
      realCount,
      fakePercentage,
      realPercentage,
      categoryBreakdown,
      averages: {
        confidence: Math.round(avgConfidence),
        credibility: Math.round(avgCredibility),
        aiGenerated: Math.round(avgAIGenerated),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};