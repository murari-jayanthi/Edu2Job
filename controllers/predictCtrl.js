import axios from "axios";

export const predictController = async (req, res) => {
  try {
    const {
      degree,
      major,
      cgpa,
      experience,
      skills,
      certification, // Changed from certifications to match frontend
      industryPreference,
    } = req.body;

    // Forward request to Flask
    const flaskRes = await axios.post("http://127.0.0.1:5001/predict", {
      degree: degree,
      major: major,
      cgpa: cgpa,
      experience: experience,
      skills: skills,
      certification: certification, // Changed to match frontend
      industryPreference: industryPreference,
    });

    res.status(200).send({
      success: true,
      predictions: flaskRes.data.predictions, // Changed from prediction to predictions
    });
  } catch (err) {
    console.error("Prediction error:", err.message);
    res.status(500).send({
      success: false,
      message: "Prediction service failed",
    });
  }
};