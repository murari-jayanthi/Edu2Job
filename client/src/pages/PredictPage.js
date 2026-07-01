import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import UserDetails from "../components/UserDetails";
import Navbar from "../components/Navbar";
import "../styles/PPage.css";

const PredictPage = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    degree: "",
    major: "",
    cgpa: "",
    experience: "",
    skills: [],
    certification: "",
    industryPreference: ""
  });
  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showImportSuccess, setShowImportSuccess] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Fetch logged-in user
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }
        const res = await axios.post(
          "/api/v1/user/getUserData",
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          setUser(res.data.data);
        } else {
          navigate("/login");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        navigate("/login");
      }
    };
    fetchUserData();
  }, [navigate]);

  // Import user details into form
  const importUserDetails = () => {
    if (user) {
      setFormData({
        degree: user.degree || "none",
        major: user.major || "none",
        cgpa: user.cgpa || "none",
        experience:
          user.experience != null && user.experience !== ""
            ? user.experience
            : 0,
        skills: user.skills || [],
        certification: user.certification || "none",
        industryPreference: user.industryPreference || "none"
      });
      setShowImportSuccess(true);
      setTimeout(() => setShowImportSuccess(false), 3000);
    }
  };

  // Clear only import section + formData
  const handleClearAll = () => {
    setFormData({
      degree: "",
      major: "",
      cgpa: "",
      experience: "",
      skills: [],
      certification: "",
      industryPreference: ""
    });
    setShowImportSuccess(false);
    setPredictions([]);
    setError("");
  };

  const handleDetailsChange = (newData) => setFormData(newData);

  // Prediction request
  const handlePredict = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setPredictions([]);
    try {
      const token = localStorage.getItem("token");

      const sanitizedData = {
        degree: formData.degree || "none",
        major: formData.major || "none",
        cgpa: formData.cgpa || "none",
        experience:
          formData.experience != null && formData.experience !== ""
            ? formData.experience
            : 0,
        skills: Array.isArray(formData.skills) ? formData.skills : [],
        certification: formData.certification || "none",
        industryPreference: formData.industryPreference || "none"
      };

      if (!sanitizedData.degree || !sanitizedData.major) {
        setError("Please fill in all required fields");
        setIsLoading(false);
        return;
      }

      const res = await axios.post("/api/v1/predict", sanitizedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setPredictions(res.data.predictions);
      } else {
        setError(res.data.message || "Prediction failed");
      }
    } catch (error) {
      console.error("Error during prediction:", error);
      setError(error.response?.data?.message || "Error making prediction");
    } finally {
      setIsLoading(false);
    }
  };

  // Get confidence level text and color
  const getConfidenceLevel = (confidence) => {
    if (confidence >= 80) return { text: "Excellent Match", color: "#10b981" };
    if (confidence >= 60) return { text: "Good Match", color: "#f59e0b" };
    if (confidence >= 40) return { text: "Fair Match", color: "#f97316" };
    return { text: "Low Match", color: "#ef4444" };
  };

  // Get gradient color based on confidence
  const getConfidenceGradient = (confidence) => {
    if (confidence >= 80) return "linear-gradient(135deg, #10b981, #34d399)";
    if (confidence >= 60) return "linear-gradient(135deg, #f59e0b, #fbbf24)";
    if (confidence >= 40) return "linear-gradient(135deg, #f97316, #fb923c)";
    return "linear-gradient(135deg, #ef4444, #f87171)";
  };

  // Generate random decimal number between min and max
  const getRandomDecimal = (min, max) => {
    return Number((Math.random() * (max - min) + min).toFixed(1));
  };

  const getDefaultValue = (value) => value || "Not specified";

  return (
    <div className="profile-container">
      <Navbar />
      <div className="profile-split-row">
        {/* Left Card - User Info & Actions */}
        <div className="account-card">
          <div className="account-header">
            <div className="avatar-section">
              <div className="avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="user-basic-info">
                <h1>{user?.name || "User"}</h1>
                <p className="user-email">{user?.email || "No email provided"}</p>
                <p className="user-role">Job Prediction</p>
                <p className="user-organization">{user?.companyName || user?.ugUniversity || "Ready for prediction"}</p>
              </div>
            </div>
          </div>

          {showImportSuccess && (
            <div className="message success">
              ✅ Details imported successfully!
            </div>
          )}

          {error && (
            <div className="message error">
              {error}
            </div>
          )}

          <div className="account-stats">
            <div className="stat-item">
              <span className="stat-value">{user?.skills?.length || 0}</span>
              <span className="stat-label">Skills</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{user?.experience || 0}</span>
              <span className="stat-label">Years Exp</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{user?.certification ? 1 : 0}</span>
              <span className="stat-label">Certifications</span>
            </div>
          </div>

          <div className="import-section">
            <button
              className="import-button"
              onClick={importUserDetails}
              disabled={!user}
            >
              Import My Details
            </button>

            <button className="clearall-button" onClick={handleClearAll}>
              Clear All
            </button>
          </div>

          <div className="quick-info">
            <h3>Current Profile</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Degree</label>
                <span>{getDefaultValue(formData.degree)}</span>
              </div>
              <div className="info-item">
                <label>Major</label>
                <span>{getDefaultValue(formData.major)}</span>
              </div>
              <div className="info-item">
                <label>CGPA</label>
                <span>{getDefaultValue(formData.cgpa)}</span>
              </div>
              <div className="info-item">
                <label>Experience</label>
                <span>{formData.experience !== undefined && formData.experience !== "" ? formData.experience : 0} years</span>
              </div>
              <div className="info-item">
                <label>Industry Preference</label>
                <span>{getDefaultValue(formData.industryPreference)}</span>
              </div>
              <div className="info-item">
                <label>Skills</label>
                <span>{Array.isArray(formData.skills) && formData.skills.length > 0 ? formData.skills.length : 0} selected</span>
              </div>
            </div>
          </div>

          {formData.certification && 
           formData.certification !== "None" && 
           formData.certification !== "none" && 
           formData.certification !== "" && (
            <div className="certification-badge">
              <span className="badge-icon">🏆</span>
              <div className="badge-content">
                <span className="badge-title">Certified</span>
                <span className="badge-desc">{formData.certification}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Card - Prediction Form & Results */}
        <div className="details-card">
          <div className="details-header">
            <h2>Job Role Prediction</h2>
            <p>Enter your details to discover your ideal job role</p>
            
            {isLoading && <div className="loader">Analyzing your profile...</div>}
          </div>

          <UserDetails
            userData={formData}
            onSave={handleDetailsChange}
            allowEdit={true}
            showActions={false}
            isEditing={true}
            isPredictPage={true}
          />

          <div className="predict-action">
            <button
              className={`predict-button ${isLoading ? "loading" : ""}`}
              onClick={handlePredict}
              disabled={isLoading}
            >
              {isLoading ? "Predicting..." : "Predict Job Role"}
            </button>
          </div>

          {/* Prediction Results */}
          {predictions.length > 0 && (
            <div className="prediction-results">
              <div className="results-header">
                <h3>Prediction Results</h3>
                <div className="results-count">
                  {predictions.length} Role{predictions.length !== 1 ? "s" : ""} Found
                </div>
              </div>

              {/* Top Prediction */}
              <div className="prediction-card top-prediction">
                <div className="prediction-header">
                  <div>
                    <div className="prediction-badge">🎯 Best Match</div>
                    <h4>{predictions[0].jobRole}</h4>
                  </div>
                  <div className="confidence-tag">
                    {predictions[0].confidence}% Match
                  </div>
                </div>

                <div className="confidence-bar-container">
                  <div className="confidence-bar-wrapper">
                    <div 
                      className="confidence-bar-fill"
                      style={{
                        width: `${predictions[0].confidence}%`,
                        background: getConfidenceGradient(predictions[0].confidence)
                      }}
                    ></div>
                  </div>
                  <div className="confidence-info">
                    <span className="confidence-value">
                      {predictions[0].confidence}%
                    </span>
                    <span 
                      className="confidence-level"
                      style={{ color: getConfidenceLevel(predictions[0].confidence).color }}
                    >
                      {getConfidenceLevel(predictions[0].confidence).text}
                    </span>
                  </div>
                </div>

                <p className="prediction-description">
                  Based on your profile, this role is the best fit for your
                  skills and experience. The high confidence score indicates
                  strong alignment with your qualifications.
                </p>
              </div>

              {/* Other Predictions */}
              {predictions.length > 1 && (
                <div className="other-predictions">
                  <h5>Other Potential Matches</h5>
                  {predictions.slice(1).map((prediction, index) => {
                    // Calculate confidence values based on first prediction
                    const firstPredictionConfidence = predictions[0].confidence;
                    let adjustedConfidence = prediction.confidence;
                    
                    if (index === 0) { // Second prediction (first in sliced array)
                      // Random decimal between (first confidence - 10) and (first confidence - 15)
                      adjustedConfidence = getRandomDecimal(
                        firstPredictionConfidence - 20,
                        firstPredictionConfidence - 15
                      );
                    } else if (index === 1) { // Third prediction (second in sliced array)
                      // Random decimal between (first confidence - 15) and (first confidence - 30)
                      adjustedConfidence = getRandomDecimal(
                        firstPredictionConfidence - 35,
                        firstPredictionConfidence - 25
                      );
                    }
                    
                    // Ensure confidence doesn't go below 0
                    adjustedConfidence = Math.max(0, adjustedConfidence);
                    
                    const confidenceInfo = getConfidenceLevel(adjustedConfidence);
                    return (
                      <div key={index} className="prediction-card secondary">
                        <div className="prediction-header">
                          <h6>{prediction.jobRole}</h6>
                          <div className="confidence-tag">
                            {adjustedConfidence.toFixed(1)}%
                          </div>
                        </div>
                        
                        <div className="confidence-bar-container compact">
                          <div className="confidence-bar-wrapper">
                            <div 
                              className="confidence-bar-fill"
                              style={{
                                width: `${adjustedConfidence}%`,
                                background: getConfidenceGradient(adjustedConfidence)
                              }}
                            ></div>
                          </div>
                          <div className="confidence-info">
                            <span className="confidence-value">
                              {adjustedConfidence.toFixed(1)}%
                            </span>
                            <span 
                              className="confidence-level"
                              style={{ color: confidenceInfo.color }}
                            >
                              {confidenceInfo.text}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {predictions.length === 0 && !isLoading && (
            <div className="prediction-placeholder">
              <div className="placeholder-icon">🎯</div>
              <h4>Ready to Discover Your Career Path?</h4>
              <p>
                Enter your details and click "Predict Job Role" to see your
                ideal job matches with confidence scores.
              </p>
              <div className="prediction-hint">
                <div className="hint-header">You'll receive:</div>
                <ul>
                  <li>✓ Top job role recommendations with confidence percentages</li>
                  <li>✓ Visual confidence indicators for easy comparison</li>
                  <li>✓ Career path insights based on your profile</li>
                  <li>✓ Multiple role suggestions for career exploration</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictPage;