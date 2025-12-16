import { Routes, Route } from "react-router-dom";
import Analyze from "./pages/Analyze";
import Result from "./pages/Result";
import Navbar from "./components/Navbar";
import ResumeAnalysis from "./pages/ResumeAnalysis";
import ATSCheck from "./pages/ATSCheck";
import LearningRoadmap from "./pages/LearningRoadmap";
import JobCompare from "./pages/JobCompare";
import InterviewPrep from "./pages/InterviewPrep";
import ResumeAnalysisResult from "./pages/ResumeAnalysisResult";
import LearningRoadmapResult from "./pages/LearningRoadmapResult";
import InterviewPrepResult from "./pages/InterviewPrepResult";
import JobCompareResult from "./pages/JobCompareResult";

function App() {
  return (
     <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Analyze />} />
      <Route path="/result" element={<Result />} />
        <Route path="/resume-analysis" element={<ResumeAnalysis />} />
        <Route path="/ats-check" element={<ATSCheck />} />
<Route path="/resume-analysis" element={<ResumeAnalysis />} />
<Route path="/resume-analysis/result" element={<ResumeAnalysisResult />} />
        <Route path="/learning-roadmap" element={<LearningRoadmap />} />
         
        <Route
          path="/learning-roadmap/result"
          element={<LearningRoadmapResult />}
        />
        <Route path="/job-compare" element={<JobCompare />} />
         <Route path="/job-compare/result" element={<JobCompareResult />}/>
        <Route path="/interview-prep" element={<InterviewPrep />} />
        <Route path="/interview-prep/result" element={<InterviewPrepResult />} />
      </Routes>
    </>
    
      
    
  );
}

export default App;
