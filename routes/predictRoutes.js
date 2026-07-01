const express = require("express");
const axios = require("axios");
const authMiddleware = require("../middlewares/authMiddleware");
const Prediction = require("../models/predictionModel");

const router = express.Router();

// POST /api/v1/predict
router.post("/predict", authMiddleware, async (req, res) => {
  try {
    console.log("🔮 Received prediction request from frontend:", req.body);
    
    // Get authenticated user ID - FIXED: Use req.body.userId from your auth middleware
    const userId = req.body.userId;
    
    if (!userId) {
      console.error("❌ No user ID found in request");
      return res.status(401).json({
        success: false,
        message: "User not authenticated - no user ID",
      });
    }

    console.log("👤 Authenticated user ID:", userId);

    // Prepare data for Flask API
    const flaskData = {
      degree: req.body.degree || "none",
      major: req.body.major || "none", 
      cgpa: parseFloat(req.body.cgpa) || 0,
      experience: parseFloat(req.body.experience) || 0,
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
      certification: req.body.certification || "none",
      industryPreference: req.body.industryPreference || "none"
    };

    console.log("📤 Sending to Flask API:", flaskData);

    // Forward the request to the Flask API
    const response = await axios.post("http://127.0.0.1:5001/predict", flaskData, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log("📥 Flask API response:", response.data);

    // Extract prediction data from Flask API response
    const predictionData = response.data;

    if (!predictionData || !predictionData.success || !predictionData.predictions) {
      return res.status(500).json({
        success: false,
        message: "Invalid prediction data from external API",
        flaskResponse: predictionData
      });
    }

    // Get all predictions
    const predictions = predictionData.predictions;
    
    // Ensure we have at least 3 predictions (fill with defaults if needed)
    const firstPrediction = predictions[0] || { jobRole: "Unknown", confidence: 0 };
    const secondPrediction = predictions[1] || { jobRole: "Unknown", confidence: 0 };
    const thirdPrediction = predictions[2] || { jobRole: "Unknown", confidence: 0 };

    console.log("💾 Saving predictions to database:");
    console.log("  1st:", firstPrediction);
    console.log("  2nd:", secondPrediction);
    console.log("  3rd:", thirdPrediction);

    // Save all predictions to DB
    const newPrediction = new Prediction({
      user: userId, // Use the userId from req.body
      degree: req.body.degree || "none",
      major: req.body.major || "none",
      cgpa: parseFloat(req.body.cgpa) || 0,
      experience: parseFloat(req.body.experience) || 0,
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
      certifications: req.body.certification || "none",
      industryPreference: req.body.industryPreference || "none",
      
      // Primary prediction (1st)
      predictedJobRole: firstPrediction.jobRole,
      predictionConfidence: firstPrediction.confidence,
      
      // Second prediction
      secondPrediction: {
        jobRole: secondPrediction.jobRole,
        confidence: secondPrediction.confidence
      },
      
      // Third prediction
      thirdPrediction: {
        jobRole: thirdPrediction.jobRole,
        confidence: thirdPrediction.confidence
      }
    });

    await newPrediction.save();
    console.log("✅ Prediction saved to database successfully");

    // Return all 3 predictions to frontend
    res.json({
      success: true,
      predictions: [firstPrediction, secondPrediction, thirdPrediction]
    });

  } catch (error) {
    console.error("❌ Error calling Flask API or saving prediction:", error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(500).json({
        success: false,
        message: "Prediction service is unavailable. Please make sure the Flask server is running on port 5001.",
      });
    }
    
    if (error.response) {
      // Flask API returned an error
      return res.status(500).json({
        success: false,
        message: "Prediction API error",
        error: error.response.data
      });
    }
    
    // MongoDB validation error
    if (error.name === 'ValidationError') {
      console.error("MongoDB Validation Error:", error.errors);
      return res.status(500).json({
        success: false,
        message: "Database validation failed",
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Prediction failed",
      error: error.message,
    });
  }
});

// GET /api/v1/predict/prediction-history
router.get("/prediction-history", authMiddleware, async (req, res) => {
  try {
    const userId = req.body.userId; // FIXED: Use req.body.userId
    console.log("📚 Fetching prediction history for user:", userId);
    
    const history = await Prediction.find({ user: userId }).sort({ date: -1 });
    
    console.log(`✅ Found ${history.length} predictions for user`);
    res.status(200).json({ success: true, history });
  } catch (error) {
    console.error("❌ Get history error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get prediction history",
      error: error.message 
    });
  }
});

module.exports = router;