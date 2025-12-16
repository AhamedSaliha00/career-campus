import { useState } from "react";
import "./ATS.css";

export default function ATSCheck() {
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const checkATS = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("http://localhost:5000/ats-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          jobDescription: jobDesc
        })
      });

      const data = await res.json();

      // ✅ SAFETY NORMALIZATION
      setResult({
        atsScore: typeof data.atsScore === "number" ? data.atsScore : 0,
        issues: Array.isArray(data.issues) ? data.issues : [],
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : []
      });

    } catch {
      setError("ATS check failed");
    } finally {
      setLoading(false);
    }
  };

  return (
     <div className="ats-container">
    <div className="ats-form-card">
      <h2 className="ats-title">ATS Compatibility Scan</h2>
      <p className="ats-subtitle">
        Check how well your resume matches the job description
      </p>

      <textarea
        rows="6"
        placeholder="Paste RESUME text"
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
      />

      <textarea
        rows="6"
        placeholder="Paste JOB DESCRIPTION"
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
      />

      <button onClick={checkATS} disabled={loading}>
        {loading ? "Scanning ATS..." : "Run ATS Scan"}
      </button>

      {error && <p className="error">{error}</p>}
    </div>

    {result && (
      <div className="ats-result-card">
        <h3 className="section-title">ATS Score</h3>

        <div
          className="score-circle"
          style={{ "--score": result.atsScore }}
        >
          <div className="score-inner">
            {result.atsScore}%
          </div>
        </div>

        <div className="ats-sections">
          <div>
            <h4>Issues</h4>
            {result.issues.length === 0 ? (
              <p className="muted">No major ATS issues found.</p>
            ) : (
              <ul>
                {result.issues.map((i, idx) => (
                  <li key={idx}>
                    <b>{i.field}:</b> {i.message}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h4>Suggestions</h4>
            {result.suggestions.length === 0 ? (
              <p className="muted">No suggestions available.</p>
            ) : (
              <ul>
                {result.suggestions.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    )}
  </div>
);
}