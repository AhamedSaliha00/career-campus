import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-logo">🔍</span>
        <span className="brand-text">CareerLens</span>
      </div>

      <div className="nav-links">
        <NavLink to="/" end>Match</NavLink>
        <NavLink to="/resume-analysis">Resume</NavLink>
        <NavLink to="/ats-check">ATS</NavLink>
        <NavLink to="/learning-roadmap">Roadmap</NavLink>
        <NavLink to="/job-compare">Compare</NavLink>
        <NavLink to="/interview-prep">Interview</NavLink>
      </div>
    </nav>
  );
}

export default Navbar;
