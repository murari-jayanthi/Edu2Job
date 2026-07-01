const JWT = require("jsonwebtoken");

module.exports = async (req, res, next) => {
  try {
    console.log("🔐 Auth Middleware - Checking authorization...");
    const authHeader = req.headers["authorization"];
    
    if (!authHeader) {
      console.log("❌ No authorization header");
      return res.status(401).send({
        message: "Authorization header missing",
        success: false,
      });
    }
    
    const token = authHeader.split(" ")[1];
    
    if (!token) {
      console.log("❌ No token in authorization header");
      return res.status(401).send({
        message: "Token missing",
        success: false,
      });
    }
    
    console.log("🔑 Token received, verifying...");
    
    JWT.verify(token, process.env.JWT_SECRET, (err, decode) => {
      if (err) {
        console.log("❌ Token verification failed:", err.message);
        return res.status(401).send({
          message: "Auth Failed - Invalid token",
          success: false,
        });
      } else {
        console.log("✅ Token verified for user:", decode.id);
        req.body.userId = decode.id;
        console.log("👤 User ID set in req.body.userId:", req.body.userId);
        next();
      }
    });
  } catch (error) {
    console.log("❌ Auth middleware error:", error);
    res.status(401).send({
      message: "Auth Failed",
      success: false,
    });
  }
};