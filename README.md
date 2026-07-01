# Edu2Job - AI-Powered Career Guidance Platform

![Edu2Job Logo](client/public/logo192.png)

## 🚀 Overview

Edu2Job is an AI-powered career guidance platform designed to help students and job seekers identify suitable career opportunities based on their educational background, technical skills, certifications, and interests. The platform leverages Machine Learning to provide intelligent job role recommendations while offering an intuitive and responsive user experience.

This repository is maintained as part of my personal portfolio to showcase my contributions to the project.

---

## ✨ Features

- 🎯 AI-Based Job Role Prediction
- 👤 User Registration & Secure Authentication
- 📄 Profile Management
- 📊 Prediction History & Analytics
- 🤖 Machine Learning Recommendation Engine
- 📱 Fully Responsive User Interface
- 🔐 JWT Authentication
- 📈 Interactive Dashboard
- 🎨 Modern User Interface

---

# 🛠️ Technology Stack

## Frontend

- React.js
- Redux Toolkit
- React Router
- Ant Design
- Recharts
- HTML5
- CSS3
- JavaScript

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Machine Learning

- Python
- Flask
- Scikit-learn
- Pandas
- NumPy

---

# 📂 Project Structure

```
Edu2Job/
│
├── client/
│   ├── public/
│   ├── src/
│
├── controllers/
├── middleware/
├── models/
├── routes/
├── config/
├── app.py
├── server.js
├── package.json
└── README.md
```

---

# 📦 Installation

## Clone Repository

```bash
git clone https://github.com/murari-jayanthi/Edu2Job.git
cd Edu2Job
```

---

## Backend Setup

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
MONGO_URL=your_mongodb_connection_string

JWT_SECRET=your_secret_key

PORT=8080

NODE_ENV=development

PYTHON_SERVICE_URL=http://localhost:5000
```

Run Backend

```bash
npm run server
```

---

## Frontend Setup

```bash
cd client

npm install

npm start
```

---

## Python ML Service

Install dependencies

```bash
pip install flask flask-cors pandas numpy scikit-learn
```

Run

```bash
python app.py
```

---

# 🚀 Deployment

The application can be deployed using:

- Vercel (Frontend)
- Render
- Railway
- Heroku
- Docker
- MongoDB Atlas

---

# 📊 API Endpoints

## Authentication

```
POST /api/v1/user/register
```

```
POST /api/v1/user/login
```

```
POST /api/v1/user/forgot-password
```

---

## User

```
POST /api/v1/user/getUserData
```

```
POST /api/v1/user/updateProfile
```

---

## Prediction

```
POST /api/v1/predict
```

```
GET /api/v1/prediction-history
```

---

# 🎯 Key Functionalities

- User Authentication
- Career Prediction
- Profile Management
- Prediction History
- Dashboard Analytics
- Secure API Communication
- Machine Learning Integration

---

# 🎨 User Interface Highlights

- Modern Dashboard
- Glassmorphism Design
- Responsive Layout
- Interactive Charts
- Smooth Animations
- Clean Navigation
- Professional Color Scheme

---

# 🔒 Security Features

- JWT Authentication
- Password Encryption using bcrypt
- Protected API Routes
- Secure Database Connection
- Environment Variable Configuration

---

# 📈 Future Improvements

- Resume Analyzer
- Live Job Portal Integration
- AI Chat Assistant
- Skill Gap Analysis
- Mobile Application
- Interview Preparation Module
- Company Recommendation System

---

# 👨‍💻 Maintainer

## Murari Jayanthi

Software Engineering Student  
VIT-AP University

GitHub

https://github.com/murari-jayanthi

Email

jayanthimurari@gmail.com

---

# 📜 License

This project is licensed under the MIT License.

---

# ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub.

---

## Thank You!

Thank you for visiting this repository. Feedback and suggestions are always welcome.