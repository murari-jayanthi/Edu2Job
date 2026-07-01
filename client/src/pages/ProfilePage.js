import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import UserProfile from "../components/UserProfile";
import Navbar from "../components/Navbar";
import "../styles/PPage.css";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [forceEditMode, setForceEditMode] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await axios.post(
          "/api/v1/user/getUserData",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        
        if (response.data.success) {
          setUser(response.data.data);
        } else {
          navigate("/login");
        }
      } catch (error) {
        navigate("/login");
      }
    };
    
    fetchUserData();

    // Check URL parameters for auto-edit mode
    const editParam = searchParams.get("edit");
    const incompleteParam = searchParams.get("incomplete");
    
    if (editParam === "true" || incompleteParam === "true") {
      setForceEditMode(true);
      if (incompleteParam === "true") {
        setMessage({ 
          text: "Please complete your profile details to continue using the application.", 
          type: "warning" 
        });
      }
    }
  }, [navigate, searchParams]);

  const handleSaveProfile = async (formData) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      
      if (!user?._id) {
        throw new Error("User data not loaded properly");
      }

      const profileData = {
        userId: user._id,
        // Personal Details
        ...(formData.phoneNumber && { phoneNumber: formData.phoneNumber }),
        ...(formData.address && { address: formData.address }),
        
        // Educational Details
        ...(formData.tenthPercent && { tenthPercent: Number(formData.tenthPercent) }),
        ...(formData.twelfthPercent && { twelfthPercent: Number(formData.twelfthPercent) }),
        ...(formData.ugUniversity && { ugUniversity: formData.ugUniversity }),
        ...(formData.ugYear && { ugYear: Number(formData.ugYear) }),
        
        // Employment Details
        employmentStatus: formData.employmentStatus || 'student',
        ...(formData.companyName && { companyName: formData.companyName }),
        ...(formData.jobRole && { jobRole: formData.jobRole }),
        
        // Prediction Required Details
        ...(formData.degree && { degree: formData.degree }),
        ...(formData.major && { major: formData.major }),
        ...(formData.cgpa && { cgpa: Number(formData.cgpa) }),
        ...(formData.experience && { experience: Number(formData.experience) }),
        ...(formData.skills && formData.skills.length > 0 && { skills: formData.skills }),
        ...(formData.certification && { certification: formData.certification }),
        ...(formData.industryPreference && { industryPreference: formData.industryPreference })
      };

      console.log("Sending profile data:", profileData);

      const response = await axios.post(
        "/api/v1/user/updateCompleteProfile",
        profileData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        setMessage({ text: "Profile updated successfully!", type: "success" });
        setUser(prevUser => ({ ...prevUser, ...profileData }));
        setForceEditMode(false);
        
        // If this was a forced profile completion, redirect to home after a delay
        const incompleteParam = searchParams.get("incomplete");
        if (incompleteParam === "true") {
          setTimeout(() => {
            navigate("/");
          }, 2000);
        }
      } else {
        setMessage({ 
          text: response.data.message || "Failed to update profile", 
          type: "error" 
        });
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.join(', ') || 
                          error.message || 
                          "Error updating profile";
      
      setMessage({ text: errorMessage, type: "error" });
    } finally {
      setIsLoading(false);
      setTimeout(() => setMessage({ text: "", type: "" }), 5000);
    }
  };

  const getDefaultValue = (value) => value || "Not specified";

  return (
    <div className="profile-container">
      <Navbar />
      <div className="profile-split-row">
        <div className="account-card">
          <div className="account-header">
            <div className="avatar-section">
              <div className="avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="user-basic-info">
                <h1>{user?.name || "User"}</h1>
                <p className="user-email">{user?.email || "No email provided"}</p>
                <p className="user-role">{user?.jobRole || user?.employmentStatus || "Student"}</p>
                <p className="user-organization">{user?.companyName || user?.ugUniversity || "Organization not specified"}</p>
              </div>
            </div>
          </div>

          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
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

          <div className="quick-info">
            <h3>Quick Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Degree</label>
                <span>{getDefaultValue(user?.degree)}</span>
              </div>
              <div className="info-item">
                <label>Major</label>
                <span>{getDefaultValue(user?.major)}</span>
              </div>
              <div className="info-item">
                <label>CGPA</label>
                <span>{getDefaultValue(user?.cgpa)}</span>
              </div>
              <div className="info-item">
                <label>Industry Preference</label>
                <span>{getDefaultValue(user?.industryPreference)}</span>
              </div>
            </div>
          </div>

          {user?.certification && 
           user.certification !== "None" && 
           user.certification !== "none" && 
           user.certification !== "" && (
            <div className="certification-badge">
              <span className="badge-icon">🏆</span>
              <div className="badge-content">
                <span className="badge-title">Certified</span>
                <span className="badge-desc">{user.certification}</span>
              </div>
            </div>
          )}
        </div>

        <div className="details-card">
          {message.text && (
            <div className={`profile-message ${message.type}`}>
              {message.text}
            </div>
          )}
          {user && (
            <>
              <div className="details-header">
                <h2>Complete Profile</h2>
                <p>Manage your personal information and prediction required details</p>

                {isLoading && <div className="loader">Saving...</div>}
              </div>

              <UserProfile
                userData={user}
                onSave={handleSaveProfile}
                allowEdit={true}
                showActions={true}
                isEditing={forceEditMode}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;