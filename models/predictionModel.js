const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  degree: {
    type: String,
    default: "none"
  },
  major: {
    type: String,
    default: "none"
  },
  cgpa: {
    type: Number,
    default: 0
  },
  experience: {
    type: Number,
    default: 0
  },
  skills: [String],
  certifications: {
    type: String,
    default: "none"
  },
  industryPreference: {
    type: String,
    default: "none"
  },
  
  // Primary prediction (1st option)
  predictedJobRole: {
    type: String,
    required: true
  },
  predictionConfidence: {
    type: Number,
    required: true
  },
  
  // 2nd prediction
  secondPrediction: {
    jobRole: {
      type: String,
      required: true
    },
    confidence: {
      type: Number,
      required: true
    }
  },
  
  // 3rd prediction
  thirdPrediction: {
    jobRole: {
      type: String,
      required: true
    },
    confidence: {
      type: Number,
      required: true
    }
  },
  
  date: {
    type: Date,
    default: Date.now,
  },
});

// Add index for better query performance
predictionSchema.index({ user: 1, date: -1 });

const Prediction = mongoose.model("Prediction", predictionSchema);
module.exports = Prediction;