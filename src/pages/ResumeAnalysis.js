import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ResumeAnalysis.css";

export default function ResumeAnalysisUpload() {
  const [resume, setResume] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

 const analyzeResume = async () => {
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
    const res = await fetch("http://localhost:5000/resume-analysis", {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      throw new Error("Backend error");
    }

    const data = await res.json();

    // ✅ HARD GATE — do NOT navigate unless data is complete
    if (
      !data.summary ||
      !data.skills ||
      !data.experience ||
      !data.education
    ) {
      throw new Error("Incomplete analysis");
    }

    // ✅ ONLY NOW navigate
    navigate("/resume-analysis/result", {
      state: data
    });

  } catch (err) {
    setError("Resume analysis failed. Please try again.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="resume-page">
      <div className="resume-card">
        <h1 className="resume-title">Resume Section Analysis</h1>
        <p className="resume-subtitle">
          Upload your resume and get expert, section-wise feedback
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
          onClick={analyzeResume}
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze Resume"}
        </button>

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
