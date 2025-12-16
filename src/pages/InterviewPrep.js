import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./InterviewPrep.css";

export default function InterviewPrepUpload() {
  const [resume, setResume] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const startInterviewPrep = async () => {
    if (!resume || !jobDesc.trim()) {
      setError("Please upload resume and job description");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobDescription", jobDesc);

    try {
      const res = await fetch("http://localhost:5000/interview-prep", {
        method: "POST",
        body: formData
      });

      if (!res.ok) throw new Error("Backend error");

      const data = await res.json();

      navigate("/interview-prep/result", { state: data });

    } catch {
      setError("Interview preparation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="interview-page">
      <div className="interview-card">
        <h1 className="interview-title">Interview Preparation</h1>
        <p className="interview-subtitle">
          Personalized interview questions based on your resume and target role
        </p>

        <label className="file-label">
          Upload Resume (PDF)
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setResume(e.target.files[0])}
          />
        </label>

        <textarea
          rows="5"
          placeholder="Paste job description here..."
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
        />

        <button
          className="primary-btn"
          onClick={startInterviewPrep}
          disabled={loading}
        >
          {loading ? "Preparing Questions..." : "Generate Interview Questions"}
        </button>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
