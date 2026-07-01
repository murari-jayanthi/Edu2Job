import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/HomePage.css";

const HomePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }
        
        setLoading(true);
        const res = await axios.post(
          "/api/v1/user/getUserData",
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        
        if (res.data.success) {
          setUser(res.data.data);
        } else {
          setError("Failed to fetch user data");
          navigate("/login");
        }
      } catch (err) {
        setError("An error occurred while fetching your data");
        console.error("Error fetching user data:", err);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [navigate]);

  return (
    <div className="homepage-container">
      <Navbar />
      <div className="hero-section">
        <div className="hero-content">
          {/* User Greeting */}
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading your dashboard...</p>
            </div>
          ) : error ? (
            <div className="error-container">
              <div className="error-icon">⚠️</div>
              <p className="error-message">{error}</p>
              <button className="retry-button" onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          ) : user ? (
            <div className="user-welcome">
              <h1 className="welcome-title">
                Hello, <span className="user-name-highlight">{user.name}</span>! 👋
              </h1>
            </div>
          ) : null}

          {/* Main Title */}
          <div className="main-title-section">
            <h2 className="main-title">
              Welcome to <span className="brand-highlight">Edu2Job</span>
            </h2>
          </div>

          {/* Feature Cards */}
          <div className="features-grid">
            <div className="feature-card" onClick={() => navigate("/profile")}>
              <div className="card-header">
                <div className="card-icon profile-icon">👤</div>
                <h3 className="card-title">Your Profile</h3>
              </div>
              <p className="card-description">
                Manage your personal information, skills, and preferences
              </p>
              <div className="card-footer">
                <button className="card-action-btn">View Profile</button>
              </div>
            </div>

            <div className="feature-card featured" onClick={() => navigate("/predict")}>
              <div className="card-header">
                <div className="card-icon predict-icon">🎯</div>
                <h3 className="card-title">Job Prediction</h3>
              </div>
              <p className="card-description">
                Get AI-powered job recommendations based on your skills and interests
              </p>
              <div className="card-footer">
                <button className="card-action-btn primary">Get Started</button>
              </div>
            </div>

            <div className="feature-card" onClick={() => navigate("/prediction-history")}>
              <div className="card-header">
                <div className="card-icon history-icon">📈</div>
                <h3 className="card-title">History & Analytics</h3>
              </div>
              <p className="card-description">
                Track your prediction history and career development progress
              </p>
              <div className="card-footer">
                <button className="card-action-btn">View History</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;