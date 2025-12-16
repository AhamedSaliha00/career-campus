import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LearningRoadmap.css";

export default function LearningRoadmapUpload() {
  const [resume, setResume] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const generateRoadmap = async () => {
    if (!resume || !jobDesc.trim()) {
      setError("Upload resume and job description");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobDescription", jobDesc);

    try {
      const res = await fetch("http://localhost:5000/learning-roadmap", {
        method: "POST",
        body: formData
      });

      if (!res.ok) throw new Error();

      const data = await res.json();

      // 🚫 DO NOT NAVIGATE UNTIL DATA EXISTS
      if (!data.learningPlan || data.learningPlan.length === 0) {
        throw new Error();
      }

      navigate("/learning-roadmap/result", { state: data });

    } catch {
      setError("Failed to generate roadmap. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="roadmap-container">
      <div className="roadmap-upload-card">
        <h2 className="roadmap-title">Learning Roadmap</h2>
        <p className="roadmap-subtitle">
          Upload your resume and get a personalized learning plan
        </p>

        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setResume(e.target.files[0])}
        />

        <textarea
          rows="6"
          placeholder="Paste job description..."
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
        />

        <button  className="roadmap-card-button" onClick={generateRoadmap} disabled={loading}>
          {loading ? "Generating..." : "Generate Roadmap"}
        </button>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
