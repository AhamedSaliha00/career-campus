import { useLocation, useNavigate } from "react-router-dom";
import "./InterviewPrepResult.css";

const STATIC_PREP_TIPS = [
  "Study the job description carefully and map your experience to each requirement.",
  "Prepare 2–3 real project examples using the STAR method (Situation, Task, Action, Result).",
  "Revise core fundamentals related to the role instead of memorizing answers.",
  "Practice explaining complex concepts in simple, non-technical language.",
  "Prepare thoughtful questions to ask the interviewer about the team and role.",
  "Do at least one mock interview to improve confidence and clarity.",
  "Review your resume line by line — anything written is fair game.",
  "Sleep well and avoid last-minute cramming before the interview."
];

export default function InterviewPrepResult() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // Safety: if user refreshes directly
  if (!state) {
    navigate("/interview-prep");
    return null;
  }

  const {
    commonQuestions = [],
    technicalQuestions = [],
    hrQuestions = [],
   
  } = state;

  return (
    <div className="interview-result-page">
      <h1 className="result-title">Interview Preparation</h1>
      <p className="result-subtitle">
        AI-generated questions tailored to your resume and target role
      </p>

      <div className="result-grid">
        <Section title="Common Questions" items={commonQuestions} />
        <Section title="Technical Questions" items={technicalQuestions} />
        <Section title="HR Questions" items={hrQuestions} />
        <Section title="Preparation Tips" items={STATIC_PREP_TIPS}/>
      </div>

      <button
        className="primary-btn"
        onClick={() => navigate("/interview-prep")}
      >
        Prepare Another Role
      </button>
    </div>
  );
}

function Section({ title, items }) {
  return (
    <div className="result-card">
      <h3>{title}</h3>
      {items.length === 0 ? (
        <p className="muted">No items generated.</p>
      ) : (
        <ul>
          {items.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
