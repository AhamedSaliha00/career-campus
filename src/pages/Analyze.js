import { useState } from "react";
import { useNavigate } from "react-router-dom";
import './Analyze.css'

function Analyze() {
  const [resume, setResume] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (!resume || !jobDesc) {
      setError("Upload resume and job description");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobDescription", jobDesc);

    try {
      const response = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      // 🔁 Navigate to result page WITH backend data
      navigate("/result", { state: data });

    } catch (err) {
      console.error(err);
      setError("Backend not reachable or analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1 className="title">CareerLens</h1>
      <p className="subtitle">AI-powered Resume & Job Match Analysis</p>

      <div className="form-card">
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setResume(e.target.files[0])}
        />

        <textarea
          rows="6"
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          placeholder="Paste job description..."
        />

        <button onClick={handleAnalyze} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze"}
        </button>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}

export default Analyze;
