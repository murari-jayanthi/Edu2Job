const express = require("express");
const {
  loginController,
  registerController,
  authController,
  forgotPasswordController,
  updateProfileController,
  updatePersonalDetailsController,
  updateCompleteProfileController,
} = require("../controllers/userCtrl");

const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// LOGIN || POST
router.post("/login", loginController);

// REGISTER || POST
router.post("/register", registerController);

// FORGOT PASSWORD || POST
router.post("/forgot-password", forgotPasswordController);

// AUTH || POST
router.post("/getUserData", authMiddleware, authController);

// UPDATE PROFILE || POST
router.post("/updateProfile", authMiddleware, updateProfileController);

// UPDATE PERSONAL DETAILS || POST
router.post("/updatePersonalDetails", authMiddleware, updatePersonalDetailsController);

// UPDATE COMPLETE PROFILE || POST
router.post("/updateCompleteProfile", authMiddleware, updateCompleteProfileController);

module.exports = router;
