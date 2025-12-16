function buildPrompt(resume, job) {
  return `
You are an AI career assistant and ATS expert.

Analyze the resume against the job description.

Resume:
${resume}

Job Description:
${job}

Rules:
- Do NOT exaggerate strengths
- missingSkills MUST list important skills clearly missing from the resume
- recommendations MUST include practical resume improvement tips
- matchScore MUST be a FLOAT between 0 and 1 (confidence only, not final score)

Respond ONLY in valid JSON:
{
  "matchScore": 0.0,
  "missingSkills": [],
  "recommendations": [],
  "summary": ""
}
`;
}

module.exports = { buildPrompt };
