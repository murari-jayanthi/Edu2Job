import React, { useState, useEffect } from "react";
import "../styles/UserDetails.css";

const UserDetails = ({
  userData,
  onSave,
  onCancel,
  isEditing: externalIsEditing,
  allowEdit = true,
  showActions = true,
  isPredictPage = false
}) => {
  const [formData, setFormData] = useState({
    degree: "",
    major: "",
    cgpa: "",
    experience: "",
    skills: [],
    certification: "",
    industryPreference: ""
  });
  const [isEditing, setIsEditing] = useState(externalIsEditing || false);
  const [showSkillsDropdown, setShowSkillsDropdown] = useState(false);
  const [skillSearchTerm, setSkillSearchTerm] = useState("");

  // Extended skills for Web Development + existing ones
  const allSkills = [
    "Accounting", "AutoCAD", "C", "C++", "Circuit Design",
    "Data Analysis", "Econometrics", "Embedded Systems", "Excel",
    "Financial Modeling", "Java", "Machine Learning", "MATLAB",
    "Python", "R", "Risk Analysis", "SolidWorks", "SQL",
    "Statistics", "Thermodynamics", "VHDL",
    // Web Development Skills
    "HTML", "CSS", "JavaScript", "React", "Redux", "Node.js", "Express.js",
    "MongoDB", "TypeScript", "Next.js", "TailwindCSS", "REST API",
    "GraphQL", "Git", "Docker", "Kubernetes", "Jest", "Cypress"
  ];

  // Extended certifications for Web Development
  const allCertifications = [
    "PMP", "Six Sigma", "Data Science Certificate",
    "AWS Certified Solutions Architect", "Cybersecurity Certified",
    "AI Specialist", "Teaching License", "Medical Board Certified", "None",
    // Web Development Certifications
    "MERN Stack Developer Certificate", "React Certification",
    "Full Stack Web Development Certificate", "Node.js Certification",
    "Frontend Developer Nanodegree", "Backend Developer Nanodegree"
  ];

  const degreeMajorsMap = {
    "B.Tech": ["Computer Science", "Mechanical", "Civil", "Electrical"],
    "M.Tech": ["Computer Science", "Mechanical", "Civil"],
    "MBA": ["Finance", "Marketing", "Human Resources", "Economics"],
    "B.Sc": ["Physics", "Chemistry", "Mathematics"],
    "M.Sc": ["Physics", "Chemistry", "Mathematics"],
    "BA": ["English", "Economics", "History"],
    "B.Ed": ["Education"],
    "MBBS": ["Medicine"],
    "Diploma": ["Mechanical", "Civil", "Electrical"]
  };

  const degreeIndustryMap = {
    "MBBS": ["Healthcare"],
    "B.Sc": ["Research"],
    "M.Sc": ["Research"],
    "BA": ["Education"],
    "B.Ed": ["Education"],
    "Diploma": ["Manufacturing"],
    "B.Tech": ["Research", "Finance", "Education", "Manufacturing", "IT"],
    "M.Tech": ["Manufacturing", "IT"],
    "MBA": ["IT", "Manufacturing", "Finance"]
  };

  useEffect(() => {
    if (userData) {
      setFormData({
        degree: userData.degree || "",
        major: userData.major || "",
        cgpa: userData.cgpa || "",
        experience: userData.experience || "",
        skills: Array.isArray(userData.skills) ? userData.skills : [],
        certification: userData.certification || "",
        industryPreference: userData.industryPreference || ""
      });
    }
  }, [userData]);

  useEffect(() => {
    if (externalIsEditing !== undefined) {
      setIsEditing(externalIsEditing);
    }
  }, [externalIsEditing]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let updatedForm = { ...formData, [name]: value };

    if (name === "degree") {
      updatedForm.major = "";
      updatedForm.industryPreference = "";
    }

    setFormData(updatedForm);

    if (isPredictPage && onSave) {
      onSave(updatedForm);
    }
  };

  const toggleSkill = (skill) => {
    if (!isEditing) return;

    const newSkills = formData.skills.includes(skill)
      ? formData.skills.filter(s => s !== skill)
      : [...formData.skills, skill];

    setFormData(prev => ({ ...prev, skills: newSkills }));

    if (isPredictPage && onSave) {
      onSave({ ...formData, skills: newSkills });
    }
  };

  // Filter skills based on search term
  const filteredSkills = allSkills.filter(skill =>
    skill.toLowerCase().includes(skillSearchTerm.toLowerCase())
  );

  const handleSkillsDropdownToggle = () => {
    setShowSkillsDropdown(!showSkillsDropdown);
    if (!showSkillsDropdown) {
      setSkillSearchTerm(""); // Reset search when opening dropdown
    }
  };

  const handleCertificationChange = (e) => {
    if (!isEditing) return;
    const newCert = e.target.value;
    setFormData(prev => {
      const updated = { ...prev, certification: newCert };
      if (isPredictPage && onSave) {
        onSave(updated);
      }
      return updated;
    });
  };

  const handleSave = () => {
    if (onSave) onSave(formData);
    if (externalIsEditing === undefined) setIsEditing(false);
  };

  const handleCancel = () => {
    if (userData) {
      setFormData({
        degree: userData.degree || "",
        major: userData.major || "",
        cgpa: userData.cgpa || "",
        experience: userData.experience || "",
        skills: Array.isArray(userData.skills) ? userData.skills : [],
        certification: userData.certification || "",
        industryPreference: userData.industryPreference || ""
      });
    }
    if (onCancel) onCancel();
    if (externalIsEditing === undefined) setIsEditing(false);
  };

  const handleEdit = () => setIsEditing(true);

  const majorsForSelectedDegree = formData.degree
    ? degreeMajorsMap[formData.degree] || []
    : [];

  const industriesForSelectedDegree = formData.degree
    ? degreeIndustryMap[formData.degree] || []
    : [];

  return (
  <div className="user-details">
    {showActions && allowEdit && !isEditing && (
      <div className="details-actions">
        <button type="button" className="edit-button" onClick={handleEdit}>
          Edit Details
        </button>
      </div>
    )}

    {showActions && isEditing && (
      <div className="form-actions">
        <button type="button" className="cancel-button" onClick={handleCancel}>
          Cancel
        </button>
        <button type="button" className="save-button" onClick={handleSave}>
          Save Changes
        </button>
      </div>
    )}

    <div className="details-form">
      {/* Add a header section */}

      {/* Wrap form content in sections */}
      <div className="form-section">
        <h3>Education & Experience</h3>
        <div className="form-grid">
          {/* Your existing form fields */}
          {/* Degree */}
          <div className="form-group">
            <label htmlFor="degree">Degree</label>
            <select
              id="degree"
              name="degree"
              value={formData.degree}
              onChange={handleInputChange}
              disabled={!isEditing}
              className={!isEditing ? "disabled-field" : ""}
            >
              <option value="">Select Degree</option>
              {Object.keys(degreeMajorsMap).map(deg => (
                <option key={deg} value={deg}>{deg}</option>
              ))}
            </select>
          </div>

          {/* Major */}
          <div className="form-group">
            <label htmlFor="major">Major</label>
            <select
              id="major"
              name="major"
              value={formData.major}
              onChange={handleInputChange}
              disabled={!isEditing || !formData.degree}
              className={!isEditing ? "disabled-field" : ""}
            >
              <option value="">Select Major</option>
              {majorsForSelectedDegree.map(major => (
                <option key={major} value={major}>{major}</option>
              ))}
            </select>
          </div>

          {/* CGPA */}
          <div className="form-group">
            <label htmlFor="cgpa">CGPA</label>
            <input
              type="number"
              id="cgpa"
              name="cgpa"
              value={formData.cgpa}
              onChange={handleInputChange}
              min="0"
              max="10"
              step="0.01"
              disabled={!isEditing}
              className={!isEditing ? "disabled-field" : ""}
            />
          </div>

          {/* Experience */}
          <div className="form-group">
            <label htmlFor="experience">Experience (years)</label>
            <input
              type="number"
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleInputChange}
              min="0"
              max="50"
              disabled={!isEditing}
              className={!isEditing ? "disabled-field" : ""}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3>Skills & Preferences</h3>
        <div className="form-grid">
          {/* Skills */}
          <div className="form-group full-width">
            <label htmlFor="skills">Skills</label>
            <div className="multi-select-container">
              <div
                className={`multi-select-header ${!isEditing ? "disabled-field" : ""}`}
                onClick={() => isEditing && handleSkillsDropdownToggle()}
                style={{ cursor: isEditing ? "pointer" : "not-allowed" }}
              >
                <span>
                  {formData.skills.length > 0
                    ? `${formData.skills.length} skills selected`
                    : "Select skills"}
                </span>
                <span className="dropdown-arrow">
                  {showSkillsDropdown ? "▲" : "▼"}
                </span>
              </div>

              {showSkillsDropdown && isEditing && (
                <div className="multi-select-dropdown">
                  <div className="skill-search-container">
                    <input
                      type="text"
                      placeholder="Search skills..."
                      value={skillSearchTerm}
                      onChange={(e) => setSkillSearchTerm(e.target.value)}
                      className="skill-search-input"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  {filteredSkills.length > 0 ? (
                    filteredSkills.map(skill => (
                      <div
                        key={skill}
                        className="multi-select-option"
                        onClick={() => toggleSkill(skill)}
                      >
                        <input
                          type="checkbox"
                          checked={formData.skills.includes(skill)}
                          readOnly
                        />
                        <span>{skill}</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-results">
                      No skills found matching "{skillSearchTerm}"
                    </div>
                  )}
                </div>
              )}

              {formData.skills.length > 0 && (
                <div className="selected-skills-preview">
                  {formData.skills.map(skill => (
                    <span key={skill} className="skill-tag">
                      {skill}
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className="remove-skill"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Certification */}
          <div className="form-group">
            <label htmlFor="certification">Certification</label>
            <select
              id="certification"
              name="certification"
              value={formData.certification}
              onChange={handleCertificationChange}
              disabled={!isEditing}
              className={!isEditing ? "disabled-field" : ""}
            >
              <option value="">Select Certification</option>
              {allCertifications.map(cert => (
                <option key={cert} value={cert}>{cert}</option>
              ))}
            </select>
          </div>

          {/* Industry Preference */}
          <div className="form-group">
            <label htmlFor="industryPreference">Industry Preference</label>
            <select
              id="industryPreference"
              name="industryPreference"
              value={formData.industryPreference}
              onChange={handleInputChange}
              disabled={!isEditing || !formData.degree}
              className={!isEditing ? "disabled-field" : ""}
            >
              <option value="">Select Industry</option>
              {industriesForSelectedDegree.map(ind => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default UserDetails;
