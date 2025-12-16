import { useLocation, useNavigate } from "react-router-dom";
import "./Result.css";

export default function Result() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    navigate("/");
    return null;
  }

  return (
    <div className="result-page">
      <div className="result-card">
        <h1 className="result-title">Career Match Analysis</h1>

        <div className="score-badge">
          <div className="score-pill">
            Match Score: {state.matchScore} / 10
          </div>
        </div>

        <div className="section">
          <h3>Summary</h3>
          <p>{state.summary}</p>
        </div>

        <div className="section">
          <h3>Missing Skills</h3>
          {state.missingSkills.length ? (
            <ul>
              {state.missingSkills.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          ) : (
            <p>No major gaps detected</p>
          )}
        </div>

        <div className="section">
          <h3>Improvement Tips</h3>
          <ul>
            {state.recommendations.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>

        <button
          className="cta-btn"
          onClick={() => navigate("/")}
        >
          Analyze Another Resume
        </button>
      </div>
    </div>
  );
}
