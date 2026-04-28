const NewsCheck = require("../models/NewsCheck");

// 🔹 Test API
exports.testAPI = (req, res) => {
  res.json({ message: "News API working" });
};

// 🔹 Fake prediction logic (temporary)
exports.predictNews = async (req, res) => {
  try {
    const { title, content } = req.body;

    const text = (title + " " + content).toLowerCase();

    // Simple fake logic (we will replace with ML later)
    const fakeWords = ["shocking", "breaking", "exclusive", "fake", "rumor"];

    let foundWords = fakeWords.filter((word) => text.includes(word));

    let prediction = foundWords.length > 0 ? "Fake" : "Real";

    let confidence = prediction === "Fake" ? 85 : 75;

    let credibilityScore = prediction === "Fake" ? 20 : 85;

    let reasons =
      prediction === "Fake"
        ? ["Sensational words detected"]
        : ["Content looks normal"];

    let category = "General";

    // Save to DB
    const newCheck = new NewsCheck({
      title,
      content,
      prediction,
      confidence,
      credibilityScore,
      category,
      suspiciousWords: foundWords,
      reasons,
    });

    await newCheck.save();

    res.json({
      success: true,
      prediction,
      confidence,
      credibilityScore,
      category,
      reasons,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 🔹 Get history
exports.getHistory = async (req, res) => {
  const data = await NewsCheck.find().sort({ createdAt: -1 });
  res.json({ success: true, data });
};

// 🔹 Delete
exports.deleteHistory = async (req, res) => {
  await NewsCheck.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Deleted" });
};