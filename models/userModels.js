const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "name is required"],
    unique: true,
    set: (value) => value.toUpperCase(),
  },
  email: {
    type: String,
    required: [true, "email is required"],
    unique: true,
  },
  password: {
    type: String,
    required: [true, "password is required"],
  },
  answer: {
    type: String,
    required: [true, "answer is required"],
  },
  
  // Professional Details
  degree: {
    type: String,
    enum: [
      "MBA", "B.Tech", "M.Tech", "B.Sc", "M.Sc",
      "BA", "B.Ed", "MBBS", "Diploma"
    ],
  },
  major: {
    type: String,
    enum: [
      "Mechanical", "Economics", "Finance", "Computer Science", "Electrical",
      "Civil", "Physics", "Chemistry", "Mathematics", "English", "History",
      "Human Resources", "Marketing", "Medicine", "Education"
    ],
  },
  cgpa: {
    type: Number,
    min: 0,
    max: 10,
  },
  experience: {
    type: Number,
    min: 0,
    max: 50,
  },
  skills: [
    {
      type: String,
      enum: [
        "Accounting", "AutoCAD", "C", "C++", "Circuit Design", "Data Analysis",
        "Econometrics", "Embedded Systems", "Excel", "Financial Modeling", "Java",
        "Machine Learning", "MATLAB", "Python", "R", "Risk Analysis", "SolidWorks",
        "SQL", "Statistics", "Thermodynamics", "VHDL",
        "HTML", "CSS", "JavaScript", "React", "Redux", "Node.js", "Express.js",
        "MongoDB", "TypeScript", "Next.js", "TailwindCSS", "REST API",
        "GraphQL", "Git", "Docker", "Kubernetes", "Jest", "Cypress"
      ],
    },
  ],
  certification: {
    type: String,
    enum: [
      "PMP", "Six Sigma", "Data Science Certificate",
      "AWS Certified Solutions Architect", "Cybersecurity Certified",
      "AI Specialist", "Teaching License", "Medical Board Certified", "None",
      "MERN Stack Developer Certificate", "React Certification",
      "Full Stack Web Development Certificate", "Node.js Certification",
      "Frontend Developer Nanodegree", "Backend Developer Nanodegree"
    ],
  },
  industryPreference: {
    type: String,
    enum: [
      "Finance", "Research", "IT", "Manufacturing", "Education", "Healthcare"
    ],
  },
  predictedJobRole: {
    type: String,
  },
  predictionConfidence: {
    type: Number,
    min: 0,
    max: 100,
  },

  // Personal Details
  phoneNumber: { type: String },
  address: { type: String },
  
  // Educational Details
  tenthPercent: { type: Number, min: 0, max: 100 },
  twelfthPercent: { type: Number, min: 0, max: 100 },
  ugUniversity: { type: String },
  ugYear: { type: Number },
  
  // Employment Details
  employmentStatus: { 
    type: String, 
    enum: ["student", "employed"],
    default: "student"
  },
  companyName: { type: String },
  jobRole: { type: String }
}, { timestamps: true });

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;