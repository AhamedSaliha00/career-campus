import { useLocation, useNavigate } from "react-router-dom";
import "./ResumeAnalysis.css";

export default function ResumeAnalysisResult() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // 🚫 Block render if data missing
  if (
    !state ||
    !state.summary ||
    !state.skills ||
    !state.experience ||
    !state.education
  ) {
    return (
      <div className="resume-container">
        <p className="loading-text">
          Analyzing your resume… please wait
        </p>
      </div>
    );
  }

  return (
    <div className="resume-container">
      <h2 className="resume-title">Resume Feedback</h2>
      <p className="resume-subtitle">
        Section-wise AI evaluation of your resume
      </p>

      <div className="resume-grid">
        <div className="section-card">
          <h3>Summary</h3>
          <p>{state.summary}</p>
        </div>

        <div className="section-card">
          <h3>Skills</h3>
          <p>{state.skills}</p>
        </div>

        <div className="section-card">
          <h3>Experience</h3>
          <p>{state.experience}</p>
        </div>

        <div className="section-card">
          <h3>Education</h3>
          <p>{state.education}</p>
        </div>
      </div>

      <div style={{ textAlign: "center", marginTop: "40px" }}>
        <button
          className="primary-btn"
          onClick={() => navigate("/resume-analysis")}
        >
          Analyze Another Resume
        </button>
      </div>
    </div>
  );
}
