require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fetch = require("node-fetch"); // ✅ replaces Node 20 fetch
const OLLAMA_URL = "http://127.0.0.1:11434/api/generate";
const app = express();
const upload = multer({ dest: "uploads/" });

app.use(cors());
app.use(express.json());

function extractInterviewJSON(text) {
  try {
    if (!text) return null;

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start === -1 || end === -1) return null;

    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}
function extractInterviewJSON(text) {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}



function extractJSON(text) {
  try {
    if (!text) return null;

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start === -1 || end === -1) return null;

    const jsonString = text.substring(start, end + 1);
    return JSON.parse(jsonString);
  } catch (err) {
    return null;
  }
}

function extractRoadmapJSON(text) {
  try {
    if (!text) return null;

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start === -1 || end === -1) return null;

    const jsonString = text.slice(start, end + 1);
    return JSON.parse(jsonString);
  } catch {
    return null;
  }
}


async function warmupModel() {
  for (let i = 1; i <= 3; i++) {
    try {
      console.log(`🔥 Warming up Phi3 (attempt ${i})...`);
      await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "phi3",
          prompt: "ready",
          stream: false,
          options: { num_predict: 5 }
        })
      });
      console.log("✅ Phi3 ready");
      return;
    } catch {
      console.log("⏳ Retry warmup...");
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  console.log("⚠️ Warmup skipped after retries");
}

warmupModel();


function buildATSPrompt(resumeText, jobText) {
  return `
You are an ATS engine.

TASK:
1. Extract REQUIRED SKILLS from the Job Description.
2. Extract PRESENT SKILLS from the Resume.
3. Compare them.
4. Calculate ATS score as a percentage.

RULES:
- ATS score must be DIFFERENT if inputs change
- Penalize missing critical skills
- Respond ONLY in valid JSON

FORMAT:
{
  "atsScore": 0,
  "issues": [
    { "field": "skill", "message": "Python missing" }
  ],
  "suggestions": [
    "Add Python experience",
    "Use job-specific keywords"
  ]
}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobText}
`;
}



/**
 * Build prompt
 */
function buildPrompt(resume, job) {
  return `
You are an AI career assistant and ATS expert.

Analyze the resume against the job description.

Resume:
${resume}

Job Description:
${job}

Rules:
- missingSkills MUST list important skills missing from the resume
- recommendations MUST contain actionable improvement tips
- matchScore MUST be a FLOAT between 0 and 1 (confidence only)

Respond ONLY in valid JSON:
{
  "matchScore": 0.0,
  "missingSkills": [],
  "recommendations": [],
  "summary": ""
}
`;
}

/**
 * Analyze endpoint
 */
app.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    console.log("📥 Analyze request received");

    const jobDescription = req.body.jobDescription || "";
    const resumeText = "Resume uploaded successfully.";

    const prompt = buildPrompt(resumeText, jobDescription);

    console.log("🚀 Sending prompt to Ollama (model: phi3)...");

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",   // ✅ YOUR MODEL — unchanged
        prompt,
        stream: false
      }),
      timeout: 0 // ✅ no header timeout
    });

    if (!response.ok) {
      throw new Error(`Ollama HTTP error ${response.status}`);
    }

    const data = await response.json();
    console.log("🧠 Phi3 response received");

    const cleaned = data.response
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let result = JSON.parse(cleaned);

    /* ---------- SAFETY ---------- */
    if (!Array.isArray(result.missingSkills)) result.missingSkills = [];

    if (!Array.isArray(result.recommendations) || result.recommendations.length === 0) {
      result.recommendations = [
        "Add measurable achievements with numbers.",
        "Explicitly mention tools and technologies.",
        "Align resume keywords with the job description.",
        "Improve formatting for ATS readability."
      ];
    }

    /* ---------- SCORING (HUMAN LOGIC) ---------- */
    let baseScore = Math.round((result.matchScore || 0.7) * 10);
    let penalty = result.missingSkills.length;

    let finalScore = baseScore - penalty;
    finalScore = Math.max(3, Math.min(10, finalScore));

    result.matchScore = finalScore;

    res.json(result);

  } catch (err) {
    console.error("❌ Analyze error:", err);
    res.status(500).json({ error: "AI analysis failed" });
  }
});

app.post("/ats-check", upload.single("resume"), async (req, res) => {
  try {
    console.log("📥 ATS check request received");

    const resumeText = req.body.resumeText;
    const jobDescription = req.body.jobDescription;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Missing input" });
    }

    const prompt = buildATSPrompt(resumeText, jobDescription);

    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",
        prompt,
        stream: false
      })
    });

    const data = await response.json();

    const cleaned = data.response
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const result = JSON.parse(cleaned);

    // Safety net
    if (!Array.isArray(result.issues)) result.issues = [];
    if (!Array.isArray(result.suggestions)) result.suggestions = [];
    if (typeof result.atsScore !== "number") result.atsScore = 50;

    res.json(result);

  } catch (err) {
    console.error("❌ ATS error:", err.message);
    res.status(500).json({ error: "ATS check failed" });
  }
});


app.post("/resume-analysis", upload.single("resume"), async (req, res) => {
  try {
    console.log("📥 Resume analysis request received");

    // ⚠️ TEMP: until PDF parsing is added
    const resumeText = `
Candidate resume content extracted here.
(Replace this with real PDF text later)
    `;

    // 🔥 STRONG JSON-ONLY PROMPT
    const prompt = `
SYSTEM:
You are a JSON API. You NEVER speak in natural language.
You NEVER add explanations.
You NEVER add markdown.
You NEVER add comments.

You MUST output ONLY raw JSON.
If you violate this, the system will fail.

TASK:
Analyze the resume and return section-wise feedback.

OUTPUT FORMAT (STRICT JSON ONLY):
{
  "summary": "string",
  "skills": "string",
  "experience": "string",
  "education": "string"
}

RULES:
- Output must start with { and end with }
- Do not include any text outside JSON
- Do not include markdown
- Do not include newlines before or after JSON

RESUME:
${resumeText}
`;

    console.log("⏳ Waiting for AI response...");

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",          // ✅ FAST MODEL
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
          num_predict: 200
        }
      })
    });

    if (!response.ok) {
      throw new Error("Ollama request failed");
    }

    const data = await response.json();

    // 🧼 CLEAN & EXTRACT JSON
    const raw = data.response.trim();

    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      console.warn("⚠️ Invalid JSON from AI, sending fallback");
      return res.json({
        summary: "Summary could not be parsed. Try again.",
        skills: "Clearly list your technical and soft skills.",
        experience: "Use action verbs and quantify impact.",
        education: "Education section looks fine but keep it concise."
      });
    }

    // ✅ FINAL SAFETY
    res.json({
      summary: result.summary || "Summary looks acceptable.",
      skills: result.skills || "Skills section can be improved.",
      experience: result.experience || "Experience needs clearer impact.",
      education: result.education || "Education section is fine."
    });

    console.log("✅ Resume analysis completed");

  } catch (err) {
    console.error("❌ Resume analysis error:", err.message);
    res.status(500).json({ error: "Resume analysis failed" });
  }
});

app.post("/learning-roadmap", upload.single("resume"), async (req, res) => {
  try {
    console.log("📥 Learning roadmap request received");

    const jobDescription = req.body.jobDescription;
    const resumeText = `
Candidate resume content extracted here.
(Replace with PDF parsing later)
    `;

    if (!jobDescription) {
      return res.status(400).json({ error: "Missing job description" });
    }

    const prompt = `
SYSTEM:
You are a STRICT JSON API.
You MUST output ONLY valid JSON.
NO text before or after JSON.

TASK:
Compare resume and job description.
Identify missing skills.
Create a learning roadmap.

OUTPUT FORMAT:
{
  "missingSkills": ["skill1", "skill2"],
  "learningPlan": [
    {
      "skill": "string",
      "duration": "string",
      "goal": "string"
    }
  ]
}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
`;

    // 🔁 helper to call Ollama
    const callAI = async () => {
      const response = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "phi3",
          prompt,
          stream: false,
          options: {
            temperature: 0.15,
            num_predict: 350
          }
        })
      });

      const data = await response.json();
      return extractRoadmapJSON(data.response);
    };

    // 🔁 TRY #1
    let parsed = await callAI();

    // 🔁 TRY #2 (auto-retry once)
    if (!parsed) {
      console.warn("⚠️ JSON failed, retrying once...");
      parsed = await callAI();
    }

    // 🧯 FINAL FALLBACK (never break UI)
    if (!parsed) {
      console.warn("⚠️ Using fallback roadmap");
      return res.json({
        missingSkills: ["System Design", "Cloud Fundamentals", "Communication"],
        learningPlan: [
          {
            skill: "System Design",
            duration: "4–6 weeks",
            goal: "Understand scalable system architecture"
          },
          {
            skill: "Cloud Fundamentals",
            duration: "3 weeks",
            goal: "Learn deployment and cloud services"
          },
          {
            skill: "Communication",
            duration: "2 weeks",
            goal: "Improve technical explanation skills"
          }
        ]
      });
    }

    res.json({
      missingSkills: parsed.missingSkills || [],
      learningPlan: parsed.learningPlan || []
    });

    console.log("✅ Learning roadmap delivered");

  } catch (err) {
    console.error("❌ Learning roadmap error:", err.message);
    res.status(500).json({ error: "Learning roadmap failed" });
  }
});



app.post("/interview-prep", upload.single("resume"), async (req, res) => {
  try {
    console.log("📥 Interview prep request received");

    const resumeText = "Resume content extracted here";
    const jobDescription = req.body.jobDescription || "";

    const prompt = `
SYSTEM:
You are a JSON API. You NEVER output text outside JSON.

OUTPUT FORMAT:
{
  "commonQuestions": ["string"],
  "technicalQuestions": ["string"],
  "hrQuestions": ["string"],
  "tips": ["string"]
}

RULES:
- All fields MUST be arrays
- Minimum 3 items per array
- Output ONLY JSON

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
`;

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
          num_predict: 500
        }
      })
    });

    const raw = await response.json();
    const parsed = extractInterviewJSON(raw.response);

    if (!parsed) throw new Error("Invalid JSON from AI");

    // ✅ HARD NORMALIZATION (critical)
    res.json({
      commonQuestions: Array.isArray(parsed.commonQuestions) ? parsed.commonQuestions : [],
      technicalQuestions: Array.isArray(parsed.technicalQuestions) ? parsed.technicalQuestions : [],
      hrQuestions: Array.isArray(parsed.hrQuestions) ? parsed.hrQuestions : [],
      tips: Array.isArray(parsed.tips) ? parsed.tips : []
    });

    console.log("✅ Interview prep data delivered");

  } catch (err) {
    console.error("❌ Interview prep error:", err.message);
    res.status(500).json({
      commonQuestions: [],
      technicalQuestions: [],
      hrQuestions: [],
      tips: []
    });
  }
});


app.post("/job-compare", upload.single("resume"), async (req, res) => {
  try {
    console.log("📥 Job comparison request received");

    const resumeText = "Extracted resume text here"; // PDF parsing later
    const job1 = req.body.job1;
    const job2 = req.body.job2;
    const job3 = req.body.job3;

    const prompt = `
SYSTEM:
You are a JSON-only API. No explanations. No markdown.

TASK:
Compare ONE resume against THREE job descriptions.
Determine the BEST FIT job.

OUTPUT JSON ONLY:
{
  "bestMatch": "Job 1 | Job 2 | Job 3",
  "reason": "Why this job fits best",
  "comparisons": [
    { "job": "Job 1", "score": 0, "feedback": "" },
    { "job": "Job 2", "score": 0, "feedback": "" },
    { "job": "Job 3", "score": 0, "feedback": "" }
  ]
}

RULES:
- Scores must differ
- Scores between 0–100
- BestFit must be highest score

RESUME:
${resumeText}

JOB 1:
${job1}

JOB 2:
${job2}

JOB 3:
${job3}
`;

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",
        prompt,
        stream: false,
        options: { temperature: 0.2, num_predict: 600 }
      })
    });

    const data = await response.json();
    const result = extractJSON(data.response);

    if (!result) throw new Error("Invalid JSON");

    res.json(result);

  } catch (err) {
    console.error("❌ Job compare error:", err.message);
    res.status(500).json({ error: "Comparison failed" });
  }
});


/**
 * Start server
 */
app.listen(5000, () => {
  console.log("✅ Backend running on http://localhost:5000");
});
