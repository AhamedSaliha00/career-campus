import { useLocation, useNavigate } from "react-router-dom";
import "./JobCompareResult.css";

export default function JobCompareResult() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (
    !state ||
    !state.bestMatch ||
    !state.reason ||
    !Array.isArray(state.comparisons)
  ) {
    return (
      <div className="compare-result-page">
        <h2>Comparison Failed</h2>
        <button onClick={() => navigate("/job-compare")}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="compare-result-page">

      {/* 🔥 HERO BEST MATCH */}
      <div className="best-hero">
        <span className="hero-badge">🏆 Best Job Match</span>
        <h1 className="hero-title">{state.bestMatch}</h1>
        <p className="hero-reason">{state.reason}</p>

        <button
          className="primary-btn"
          onClick={() => navigate("/job-compare")}
        >
          Compare Another Resume
        </button>
      </div>

      {/* 🔽 ALL JOB COMPARISONS */}
      <div className="comparison-section">
        <h2 className="section-title">Job Comparison</h2>

        <div className="comparison-grid">
          {state.comparisons.map((job, index) => (
            <div key={index} className="score-card">
              <h3>{job.job}</h3>
              <p className="score">Score: {job.score}/100</p>
              <p className="feedback">{job.feedback}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
