const userModel = require("../models/userModels");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/**
 * REGISTER
 */
const registerController = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if email exists
    const existingEmail = await userModel.findOne({ email });
    if (existingEmail) {
      return res.status(400).send({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Check if username exists
    const existingUsername = await userModel.findOne({ name });
    if (existingUsername) {
      return res.status(400).send({
        success: false,
        message: "Username already exists. Please choose a different one.",
      });
    }

    // Validate password
    if (!password || password.length < 8) {
      return res.status(400).send({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const newUser = new userModel({
      ...req.body,
      password: hashedPassword,
    });

    await newUser.save();
    res.status(201).send({ success: true, message: "Registered Successfully" });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).send({
        success: false,
        message: `${field} already exists. Please use another ${field}.`,
      });
    }
    console.error("Register error:", error);
    res.status(500).send({ success: false, message: error.message });
  }
};

/**
 * LOGIN
 */
const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res
        .status(401)
        .send({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Check profile completeness
    const profileStatus = checkProfileCompleteness(user);

    res.status(200).send({
      success: true,
      message: "Login successful",
      token,
      username: user.name,
      profileComplete: profileStatus.isComplete,
      missingFields: profileStatus.missingFields
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send({ success: false, message: error.message });
  }
};

/**
 * CHECK PROFILE COMPLETENESS
 */
const checkProfileCompleteness = (user) => {
  const requiredFields = ['degree', 'major', 'cgpa', 'experience', 'skills', 'certification', 'industryPreference'];
  const missingFields = [];
  
  for (const field of requiredFields) {
    if (!user[field] || 
        (field === 'skills' && (!Array.isArray(user[field]) || user[field].length === 0)) ||
        (field === 'cgpa' && user[field] === 0) ||
        (field === 'experience' && user[field] < 0)) {
      missingFields.push(field);
    }
  }
  
  return {
    isComplete: missingFields.length === 0,
    missingFields
  };
};

/**
 * AUTH USER
 */
const authController = async (req, res) => {
  try {
    const user = await userModel.findById(req.body.userId).select("-password");
    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" });
    }

    // Check profile completeness
    const profileStatus = checkProfileCompleteness(user);
    
    res.status(200).send({ 
      success: true, 
      data: user,
      profileComplete: profileStatus.isComplete,
      missingFields: profileStatus.missingFields
    });
  } catch (error) {
    console.error("Auth error:", error);
    res.status(500).send({ success: false, message: "Auth error" });
  }
};

/**
 * FORGOT PASSWORD
 */
const forgotPasswordController = async (req, res) => {
  try {
    const { email, newPassword, answer } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" });
    }

    if (answer && user.answer !== answer) {
      return res
        .status(400)
        .send({ success: false, message: "Invalid security answer" });
    }

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).send({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res
      .status(200)
      .send({ success: true, message: "Password reset successful" });
  } catch (error) {
    console.error("Forgot password error:", error);
    res
      .status(500)
      .send({ success: false, message: `Error: ${error.message}` });
  }
};

/**
 * UPDATE PROFILE
 */
const updateProfileController = async (req, res) => {
  try {
    const userId = req.body.userId;
    const updates = { ...req.body };

    // Protect fields
    delete updates._id;
    delete updates.password;
    delete updates.email;
    delete updates.predictedJobRole;
    delete updates.predictionConfidence;
    delete updates.predictionHistory;

    // Check username uniqueness
    if (updates.name && updates.name !== req.body.originalName) {
      const existingUser = await userModel.findOne({ name: updates.name });
      if (existingUser) {
        return res.status(400).send({
          success: false,
          message: "Username already exists. Please choose a different one.",
        });
      }
    }

    // Parse skills if string
    if (updates.skills && typeof updates.skills === "string") {
      updates.skills = updates.skills
        .split(",")
        .map(s => s.trim())
        .filter(s => s);
    }

    // Trim certification string
    if (updates.certification && typeof updates.certification === "string") {
      updates.certification = updates.certification.trim();
    }

    const updatedUser = await userModel
      .findByIdAndUpdate(userId, updates, { new: true, runValidators: true })
      .select("-password");

    if (!updatedUser) {
      return res.status(404).send({ success: false, message: "User not found" });
    }

    res.status(200).send({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).send({
        success: false,
        message: `${field} already exists. Please use another ${field}.`,
      });
    }
    console.error("Update profile error:", error);
    res.status(500).send({ success: false, message: error.message });
  }
};



/**
 * UPDATE COMPLETE PROFILE (Personal + Prediction Required Details)
 */
const updateCompleteProfileController = async (req, res) => {
  try {
    const userId = req.body.userId;
    
    if (!userId) {
      return res.status(400).send({ 
        success: false, 
        message: "User ID is required" 
      });
    }

    const updates = { ...req.body };

    // Remove protected fields
    delete updates.userId;
    delete updates.password;
    delete updates.email;
    delete updates.name;
    delete updates.predictedJobRole;
    delete updates.predictionConfidence;
    delete updates.predictionHistory;

    // Clean up empty values and convert numbers
    Object.keys(updates).forEach(key => {
      if (updates[key] === null || updates[key] === '') {
        delete updates[key];
      } else if (['tenthPercent', 'twelfthPercent', 'ugYear', 'cgpa', 'experience'].includes(key)) {
        updates[key] = Number(updates[key]);
        if (isNaN(updates[key])) {
          delete updates[key];
        }
      }
    });

    // Handle skills array
    if (updates.skills) {
      if (typeof updates.skills === "string") {
        updates.skills = updates.skills.split(",").map(s => s.trim()).filter(s => s);
      }
      if (!Array.isArray(updates.skills) || updates.skills.length === 0) {
        delete updates.skills;
      }
    }

    console.log("Updating user:", userId, "with data:", updates);

    const updatedUser = await userModel
      .findByIdAndUpdate(userId, updates, { new: true, runValidators: true })
      .select("-password");

    if (!updatedUser) {
      return res.status(404).send({ 
        success: false, 
        message: "User not found" 
      });
    }

    res.status(200).send({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });

  } catch (error) {
    console.error("Update complete profile error:", error);
    res.status(500).send({ 
      success: false, 
      message: "Error updating profile: " + error.message,
      error: error.message 
    });
  }
};

/**
 * UPDATE PERSONAL DETAILS
 */
const updatePersonalDetailsController = async (req, res) => {
  try {
    const userId = req.body.userId; // ✅ Use req.body.userId instead
    const updates = { ...req.body };

    // Protect fields that shouldn't be updated via this endpoint
    delete updates.userId;
    delete updates.password;
    delete updates.email;
    delete updates.name;
    delete updates.predictedJobRole;
    delete updates.predictionConfidence;
    delete updates.predictionHistory;

    // Convert string numbers to actual numbers
    if (updates.tenthPercent) updates.tenthPercent = Number(updates.tenthPercent);
    if (updates.twelfthPercent) updates.twelfthPercent = Number(updates.twelfthPercent);
    if (updates.ugYear) updates.ugYear = Number(updates.ugYear);
    if (updates.experience) updates.experience = Number(updates.experience);

    const updatedUser = await userModel
      .findByIdAndUpdate(userId, updates, { new: true, runValidators: true })
      .select("-password");

    if (!updatedUser) {
      return res.status(404).send({ success: false, message: "User not found" });
    }

    res.status(200).send({
      success: true,
      message: "Personal details updated successfully",
      data: updatedUser,
    });

  } catch (error) {
    console.error("Update personal details error:", error);
    res.status(500).send({ 
      success: false, 
      message: "Error updating personal details",
      error: error.message 
    });
  }
};

module.exports = {
  registerController,
  loginController,
  authController,
  forgotPasswordController,
  updateProfileController,
  updatePersonalDetailsController,
  updateCompleteProfileController,
  checkProfileCompleteness,
};
