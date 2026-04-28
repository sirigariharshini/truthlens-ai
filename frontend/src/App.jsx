import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShieldCheck,
  Search,
  History,
  BarChart3,
  Trash2,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Zap,
  TrendingUp,
  Badge,
  Eye,
} from "lucide-react";
import "./App.css";

const API = "http://localhost:5000/api/news";

function App() {
  const [form, setForm] = useState({ title: "", content: "" });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("form"); // "form", "stats", "history"

  // Fetch prediction history from database
  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API}/history`);
      setHistory(res.data.data);
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  // Fetch statistics from database
  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/stats`);
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchHistory();
    fetchStats();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Submit analysis request
  const analyzeNews = async (e) => {
    e.preventDefault();

    if (!form.title || !form.content) {
      alert("Please enter both title and content");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API}/predict`, form);
      setResult(res.data);
      setForm({ title: "", content: "" });
      setActiveTab("result");
      // Refresh history and stats
      await Promise.all([fetchHistory(), fetchStats()]);
    } catch (error) {
      console.error("Error analyzing news:", error);
      alert("Error analyzing news. Please check the backend.");
    }
    setLoading(false);
  };

  // Delete history item
  const deleteItem = async (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        await axios.delete(`${API}/history/${id}`);
        fetchHistory();
        fetchStats();
      } catch (error) {
        console.error("Error deleting item:", error);
      }
    }
  };

  // Format percentage with color
  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return "#10b981"; // green
    if (confidence >= 60) return "#f59e0b"; // amber
    return "#ef4444"; // red
  };

  return (
    <div className="app">
      {/* Header Navigation */}
      <nav className="navbar">
        <div className="brand">
          <ShieldCheck size={30} />
          <span>TruthLens AI</span>
        </div>
        <p>Advanced Fake News Detection with Explainability</p>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="heroText">
          <div className="badge">
            <Sparkles size={16} />
            AI-Powered News Verification
          </div>

          <h1>Detect fake news with AI-powered explainability</h1>

          <p>
            TruthLens AI analyzes news articles using machine learning to detect
            fake news, identify suspicious language, detect AI-generated content,
            and provide credibility scores with detailed explanations.
          </p>

          <div className="heroStats">
            <div>
              <strong>{stats?.totalChecks || 0}</strong>
              <span>Total Checks</span>
            </div>
            <div>
              <strong>{stats?.fakeCount || 0}</strong>
              <span>Fake Detected</span>
            </div>
            <div>
              <strong>{stats?.realCount || 0}</strong>
              <span>Real Detected</span>
            </div>
          </div>
        </div>

        {/* Analysis Form Card */}
        <div className="analysisCard">
          <div className="cardTitle">
            <Search />
            <h2>Analyze News Article</h2>
          </div>

          <form onSubmit={analyzeNews}>
            <label htmlFor="title">Article Title *</label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="Enter the news headline..."
              value={form.title}
              onChange={handleChange}
              required
            />

            <label htmlFor="content">Article Content *</label>
            <textarea
              id="content"
              name="content"
              placeholder="Paste the full article text here..."
              value={form.content}
              onChange={handleChange}
              rows={8}
              required
            />

            <button type="submit" disabled={loading} className="submitBtn">
              {loading ? (
                <>
                  <Sparkles size={18} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap size={18} />
                  Analyze Credibility
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* Result Section */}
      {result && (
        <section className="resultSection">
          <div
            className={`resultCard ${
              result.prediction === "Fake" ? "fake" : "real"
            }`}
          >
            {/* Result Header */}
            <div className="resultHeader">
              {result.prediction === "Fake" ? (
                <AlertTriangle size={40} color="#ef4444" />
              ) : (
                <CheckCircle size={40} color="#10b981" />
              )}
              <div>
                <h2>{result.prediction === "Fake" ? "⚠️ Likely FAKE" : "✓ Likely REAL"}</h2>
                <p className="confidence">
                  Confidence: <strong>{result.confidence}%</strong>
                </p>
              </div>
            </div>

            {/* Main Scores Grid */}
            <div className="scoresGrid">
              <div className="scoreBox credibility">
                <span>Credibility Score</span>
                <strong>{result.credibilityScore || 0}/100</strong>
                <div className="scoreBar">
                  <div
                    className="scoreBarFill"
                    style={{
                      width: `${result.credibilityScore || 0}%`,
                      backgroundColor: getConfidenceColor(result.credibilityScore || 0),
                    }}
                  ></div>
                </div>
              </div>

              <div className="scoreBox aiGenerated">
                <span>AI-Generated Score</span>
                <strong>{result.aiGeneratedScore || 0}/100</strong>
                <div className="scoreBar">
                  <div
                    className="scoreBarFill"
                    style={{
                      width: `${result.aiGeneratedScore || 0}%`,
                      backgroundColor:
                        (result.aiGeneratedScore || 0) > 60 ? "#ef4444" : "#10b981",
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Details Grid */}
            <div className="detailsSection">
              <div className="detailBox">
                <h4>
                  <Badge size={18} />
                  Category
                </h4>
                <p className="categoryTag">{result.category || "General"}</p>
              </div>

              <div className="detailBox">
                <h4>
                  <TrendingUp size={18} />
                  Confidence
                </h4>
                <p className="confidenceText">{result.confidence}% sure this is {result.prediction}</p>
              </div>
            </div>

            {/* Suspicious Words */}
            {result.suspiciousWords && result.suspiciousWords.length > 0 && (
              <div className="wordsSection suspicious">
                <h4>⚠️ Sensational Language Detected</h4>
                <div className="wordsList">
                  {result.suspiciousWords.map((word, index) => (
                    <span key={index} className="wordTag suspicious">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Credibility Words */}
            {result.credibilityWords && result.credibilityWords.length > 0 && (
              <div className="wordsSection credible">
                <h4>✓ Credibility Indicators Found</h4>
                <div className="wordsList">
                  {result.credibilityWords.map((word, index) => (
                    <span key={index} className="wordTag credible">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Explanation */}
            <div className="explanationSection">
              <h4>
                <Eye size={18} />
                Why This Prediction?
              </h4>
              {result.explanation && result.explanation.length > 0 ? (
                <ul className="explanationList">
                  {result.explanation.map((point, index) => (
                    <li key={index}>{point}</li>
                  ))}
                </ul>
              ) : (
                <p>No detailed explanation available.</p>
              )}
            </div>

            {/* AI Detection Note */}
            {result.aiGeneratedScore > 60 && (
              <div className="aiWarning">
                <Sparkles size={18} />
                <p>
                  This article shows signs of AI-generated content ({result.aiGeneratedScore}/100).
                  Consider verifying through multiple sources.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Dashboard Section */}
      <section className="dashboard">
        <div className="sectionTitle">
          <BarChart3 />
          <h2>Dashboard & Statistics</h2>
        </div>

        <div className="statsGrid">
          <div className="statCard primary">
            <span>Total Checks</span>
            <strong>{stats?.totalChecks || 0}</strong>
          </div>
          <div className="statCard fake">
            <span>Fake Detected</span>
            <strong>{stats?.fakeCount || 0}</strong>
            <small>{stats?.fakePercentage || 0}%</small>
          </div>
          <div className="statCard real">
            <span>Real Detected</span>
            <strong>{stats?.realCount || 0}</strong>
            <small>{stats?.realPercentage || 0}%</small>
          </div>
          {stats?.averages && (
            <>
              <div className="statCard">
                <span>Avg Confidence</span>
                <strong>{stats.averages.confidence}%</strong>
              </div>
              <div className="statCard">
                <span>Avg Credibility</span>
                <strong>{stats.averages.credibility}/100</strong>
              </div>
              <div className="statCard">
                <span>Avg AI-Generated</span>
                <strong>{stats.averages.aiGenerated}/100</strong>
              </div>
            </>
          )}
        </div>

        {/* Category Breakdown */}
        {stats?.categoryBreakdown && stats.categoryBreakdown.length > 0 && (
          <div className="categorySection">
            <h3>Category Breakdown</h3>
            <div className="categoryGrid">
              {stats.categoryBreakdown.map((cat, index) => (
                <div key={index} className="categoryCard">
                  <span>{cat._id}</span>
                  <strong>{cat.count}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* History Section */}
      <section className="historySection">
        <div className="sectionTitle">
          <History />
          <h2>Prediction History</h2>
        </div>

        {history.length === 0 ? (
          <p className="empty">
            No checks yet. Analyze your first news article above to get started.
          </p>
        ) : (
          <div className="historyList">
            {history.map((item) => (
              <div className="historyCard" key={item._id}>
                <div className="historyContent">
                  <div className="historyTitle">
                    <h3>{item.title}</h3>
                    <span
                      className={`badge ${
                        item.prediction === "Fake" ? "fake" : "real"
                      }`}
                    >
                      {item.prediction}
                    </span>
                  </div>

                  <p className="historyPreview">{item.content.slice(0, 100)}...</p>

                  <div className="chips">
                    <span className="chip category">{item.category}</span>
                    <span className="chip">
                      {item.confidence}% confidence
                    </span>
                    <span className="chip">
                      Credibility: {item.credibilityScore}/100
                    </span>
                    {item.aiGeneratedScore > 60 && (
                      <span className="chip ai">
                        AI: {item.aiGeneratedScore}/100
                      </span>
                    )}
                  </div>

                  {/* Show explanation preview */}
                  {item.explanation && item.explanation.length > 0 && (
                    <div className="explanationPreview">
                      <small>{item.explanation[0]}</small>
                    </div>
                  )}
                </div>

                <button
                  className="deleteBtn"
                  onClick={() => deleteItem(item._id)}
                  title="Delete this record"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>
          🔒 TruthLens AI | Powered by Machine Learning | All predictions are
          for reference only
        </p>
      </footer>
    </div>
  );
}

export default App;