import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./JobCompare.css";

export default function JobCompareUpload() {
  const [resume, setResume] = useState(null);
  const [jobs, setJobs] = useState(["", "", ""]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCompare = async () => {
    if (!resume || jobs.some(j => !j.trim())) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("resume", resume);
    jobs.forEach((j, i) => formData.append(`job${i + 1}`, j));

    const res = await fetch("http://localhost:5000/job-compare", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    navigate("/job-compare/result", { state: data });
  };

  return (
    <div className="compare-page">
      <div className="compare-card">
        <h1 className="title">Job Fit Comparator</h1>
        <p className="description">Find which role best matches your resume</p>

        <input type="file" accept=".pdf" onChange={e => setResume(e.target.files[0])} />

        {jobs.map((j, i) => (
          <textarea
            key={i}
            rows="4"
            placeholder={`Job Description ${i + 1}`}
            value={j}
            onChange={e => {
              const copy = [...jobs];
              copy[i] = e.target.value;
              setJobs(copy);
            }}
          />
        ))}

        <button onClick={handleCompare} disabled={loading}>
          {loading ? "Comparing..." : "Compare Jobs"}
        </button>
      </div>
    </div>
  );
}
