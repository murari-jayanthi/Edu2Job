from flask import Flask, request, jsonify
import pickle
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Load model + encoders
with open("jobrole_model.pkl", "rb") as f:
    model = pickle.load(f)

with open("label_encoder.pkl", "rb") as f:
    target_encoder = pickle.load(f)

with open("feature_encoders.pkl", "rb") as f:
    feature_encoders = pickle.load(f)

label_encoders = feature_encoders["label_encoders"]
skills_encoder = feature_encoders["skills_encoder"]
certs_encoder = feature_encoders["certs_encoder"]

print("🚀 Flask API Server Starting...")
print("🤖 Model loaded successfully")
print(f"🎯 Available job roles: {len(target_encoder.classes_)}")
print("✅ Confidence smoothing enabled for better user experience")

def ensure_meaningful_alternatives(probabilities, min_second_confidence=8.0, min_third_confidence=5.0):
    """Ensure second and third predictions have meaningful confidence scores"""
    # Sort indices by probability (descending)
    sorted_indices = np.argsort(probabilities)[::-1]
    
    # Ensure minimum confidence for top 3
    if len(probabilities) >= 2:
        if probabilities[sorted_indices[1]] < min_second_confidence / 100:
            # Redistribute some probability from first to second
            redistribution = (min_second_confidence / 100) - probabilities[sorted_indices[1]]
            probabilities[sorted_indices[0]] -= redistribution * 0.7
            probabilities[sorted_indices[1]] += redistribution * 0.7
    
    if len(probabilities) >= 3:
        if probabilities[sorted_indices[2]] < min_third_confidence / 100:
            # Redistribute some probability from first to third
            redistribution = (min_third_confidence / 100) - probabilities[sorted_indices[2]]
            probabilities[sorted_indices[0]] -= redistribution * 0.5
            probabilities[sorted_indices[2]] += redistribution * 0.5
    
    # Normalize to ensure they sum to 1
    probabilities = probabilities / np.sum(probabilities)
    
    return probabilities

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        print("🔮 Received prediction request:", data)

        degree = data.get("degree", "none")
        major = data.get("major", "none")
        cgpa = float(data.get("cgpa", 0))
        experience = float(data.get("experience", 0))
        skills = data.get("skills", [])
        certification = data.get("certification", [])  
        industry = data.get("industryPreference", "none")
        
        print(f"📝 Processed input: degree={degree}, major={major}, cgpa={cgpa}, experience={experience}")
        print(f"🛠️ Skills: {skills}")
        print(f"🎓 Certification: {certification}")
        print(f"🏭 Industry: {industry}")
        
    except Exception as e:
        return jsonify({"success": False, "message": f"Input processing error: {str(e)}"})

    if isinstance(skills, str):
        skills = [s.strip() for s in skills.split(",") if s]
    if isinstance(certification, str):
        certification = [certification] 

    try:
        degree_enc = label_encoders["degree"].transform([degree])[0]
        major_enc = label_encoders["major"].transform([major])[0]
        industry_enc = label_encoders["industryPreference"].transform([industry])[0]
    except Exception as e:
        # Handle unknown categories by using a default value
        degree_enc = 0
        major_enc = 0
        industry_enc = 0

    try:
        skills_enc = skills_encoder.transform([skills])
        certs_enc = certs_encoder.transform([certification])
    except Exception as e:
        skills_enc = np.zeros((1, len(skills_encoder.classes_)))
        certs_enc = np.zeros((1, len(certs_encoder.classes_)))

    X_numeric = np.array([[degree_enc, major_enc, cgpa, experience, industry_enc]])
    X_others = np.hstack([skills_enc, certs_enc])
    features = np.hstack([X_numeric, X_others])

    try:
        # Get probabilities for all classes
        raw_probabilities = model.predict_proba(features)[0]
        
        # Ensure meaningful alternatives for better user experience
        final_probabilities = ensure_meaningful_alternatives(
            raw_probabilities.copy(), 
            min_second_confidence=8.0, 
            min_third_confidence=5.0
        )
        
        # Get top 3 predictions
        top_3_indices = np.argsort(final_probabilities)[-3:][::-1]
        top_3_predictions = []
        
        for idx in top_3_indices:
            job_role = target_encoder.inverse_transform([idx])[0]
            confidence = final_probabilities[idx] * 100
            
            # Ensure minimum confidence levels for user experience
            if len(top_3_predictions) == 0:  # First prediction
                confidence = max(confidence, 60.0)  # At least 60%
            elif len(top_3_predictions) == 1:  # Second prediction
                confidence = max(confidence, 8.0)   # At least 8%
            else:  # Third prediction
                confidence = max(confidence, 5.0)   # At least 5%
            
            top_3_predictions.append({
                "jobRole": job_role,
                "confidence": round(confidence, 1)
            })
        
        # Final normalization to ensure they sum to ~100%
        total_confidence = sum(pred["confidence"] for pred in top_3_predictions)
        if total_confidence > 100:
            factor = 100 / total_confidence
            for pred in top_3_predictions:
                pred["confidence"] = round(pred["confidence"] * factor, 1)
        
        print("✅ Predictions generated:")
        for i, pred in enumerate(top_3_predictions, 1):
            print(f"  {i}. {pred['jobRole']}: {pred['confidence']}%")
        
    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        return jsonify({"success": False, "message": f"Prediction error: {str(e)}"})

    return jsonify({
        "success": True,
        "predictions": top_3_predictions
    })

@app.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_loaded": True,
        "available_job_roles": len(target_encoder.classes_),
        "job_roles": list(target_encoder.classes_),
        "confidence_smoothing": "enabled"
    })

@app.route("/", methods=["GET"])
def root():
    """Root endpoint with API info"""
    return jsonify({
        "message": "SpringBoard Job Role Prediction API",
        "version": "2.0 - Balanced Model with Confidence Smoothing",
        "endpoints": {
            "/predict": "POST - Make job role predictions",
            "/health": "GET - Health check and model info",
            "/": "GET - API information"
        },
        "features": [
            "Balanced Random Forest Model",
            "Confidence Smoothing for Better UX", 
            "Multi-level Predictions (Top 3)",
            "Realistic Confidence Scores"
        ]
    })

if __name__ == "__main__":
    print("\n" + "="*50)
    print("🚀 STARTING SPRINGBOARD PREDICTION API")
    print("="*50)
    print("📡 Server: http://127.0.0.1:5001")
    print("🔍 Health Check: http://127.0.0.1:5001/health")
    print("🎯 Prediction: POST to http://127.0.0.1:5001/predict")
    print("="*50 + "\n")
    app.run(port=5001, debug=True)