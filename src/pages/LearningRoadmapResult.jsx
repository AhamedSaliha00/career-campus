import { useLocation, useNavigate } from "react-router-dom";
import "./LearningRoadmap.css";

export default function LearningRoadmapResult() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // Safety
  if (
    !state ||
    !Array.isArray(state.learningPlan) ||
    !Array.isArray(state.missingSkills)
  ) {
    navigate("/learning-roadmap");
    return null;
  }

  return (
    <div className="roadmap-page">
      {/* ---------- HEADER ---------- */}
      <h1 className="roadmap-title">Your Learning Roadmap</h1>
      <p className="roadmap-subtitle">
        Skills you’re missing — and how to master them step by step
      </p>

      {/* ---------- MISSING SKILLS ---------- */}
      <div className="missing-skills-section">
        <h3>Missing Skills Identified</h3>

        <div className="missing-skills-list">
          {state.missingSkills.map((skill, idx) => (
            <span className="missing-skill-chip" key={idx}>
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- ROADMAP ---------- */}
      <div className="horizontal-roadmap">
        {state.learningPlan.map((step, index) => (
          <div className="roadmap-step" key={index}>
            <div className="roadmap-card">
              <span className="step-index">{index + 1}</span>

              <h4>{step.skill}</h4>

              {step.duration && (
                <p>
                  <b>Duration:</b> {step.duration}
                </p>
              )}

              {step.goal && (
                <p>
                  <b>Goal:</b> {step.goal}
                </p>
              )}
            </div>

            {index !== state.learningPlan.length - 1 && (
              <div className="roadmap-connector" />
            )}
          </div>
        ))}
      </div>

      {/* ---------- ACTION ---------- */}
      <div className="roadmap-action">
        <button onClick={() => navigate("/learning-roadmap")}>
          Generate Another Roadmap
        </button>
      </div>
    </div>
  );
}
