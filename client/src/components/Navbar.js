// components/Navbar.js
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem("token");
    setHasToken(!!token);
    
    // Listen for storage changes (in case of logout from another tab)
    const handleStorageChange = () => {
      const token = localStorage.getItem("token");
      setHasToken(!!token);
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Add scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      setIsScrolled(scrollTop > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setHasToken(false);
    navigate("/login");
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path ? "active" : "";
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  // Brand button click handler
  const handleBrandClick = () => {
    navigate("/");
    setIsMenuOpen(false);
  };

  // Don't show navbar on login page
  if (location.pathname === "/login") return null;

  return (
    <nav 
      className={`navbar ${isScrolled ? 'scrolled' : ''}`} 
      role="navigation" 
      aria-label="Main navigation"
    >
      <div className="nav-brand">
        <button 
          className="brand-button"
          onClick={handleBrandClick}
          aria-label="Go to home page"
        >
          <span className="brand-text">Edu2Job</span>
        </button>
        <button 
          className="hamburger-menu"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
      
      <div className={`nav-links ${isMenuOpen ? "nav-links-open" : ""}`}>
        <button 
          className={`nav-link ${isActive("/")}`} 
          onClick={() => handleNavigation("/")}
          aria-current={location.pathname === "/" ? "page" : undefined}
        >
          🏠 Home
        </button>
        <button 
          className={`nav-link ${isActive("/profile")}`} 
          onClick={() => handleNavigation("/profile")}
          aria-current={location.pathname === "/profile" ? "page" : undefined}
        >
          👤 Profile
        </button>
        <button 
          className={`nav-link ${isActive("/predict")}`} 
          onClick={() => handleNavigation("/predict")}
          aria-current={location.pathname === "/predict" ? "page" : undefined}
        >
          🔮 Predict
        </button>
        <button 
          className={`nav-link ${isActive("/prediction-history")}`} 
          onClick={() => handleNavigation("/prediction-history")}
          aria-current={location.pathname === "/prediction-history" ? "page" : undefined}
        >
          📊 History
        </button>
        
        {hasToken ? (
          <button 
            className="nav-link logout" 
            onClick={handleLogout}
            aria-label="Log out from your account"
          >
            🚪 Logout
          </button>
        ) : (
          <button 
            className="nav-link login" 
            onClick={() => handleNavigation("/login")}
          >
            🔑 Login
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;