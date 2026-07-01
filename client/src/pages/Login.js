import React, { useState } from "react";
import "../styles/RegisterStyles.css";
import { Form, Input, message } from "antd";
import { useDispatch } from "react-redux";
import { showLoading, hideLoading } from "../redux/features/alertSlice";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import loginImage from "../assets/logo.png"; 

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [passwordVisible, setPasswordVisible] = useState(false);

  // Form handler
  const onfinishHandler = async (values) => {
    try {
      dispatch(showLoading());
      const res = await axios.post("/api/v1/user/login", values);
      dispatch(hideLoading());
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        message.success("Login Successfully");
        
        // Check if profile is incomplete
        if (!res.data.profileComplete) {
          message.info("Please complete your profile to continue");
          navigate("/profile?edit=true&incomplete=true");
        } else {
          navigate("/");
        }
        window.location.reload();
      } else {
        message.error(res.data.message);
      }
    } catch (error) {
      dispatch(hideLoading());
      console.log(error);
      message.error("Something went wrong");
    }
  };

  // Navigate to Forgot Password
  const goToForgotPassword = () => {
    navigate("/forgot-password");
  };

  // Navigate to Register
  const goToRegister = () => {
    navigate("/register");
  };

  // Toggle Password Visibility
  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  return (
    <div className="home-main-bg">
      <div className="login-container">
        {/* Left side with image */}
        <div className="login-left">
          <div className="image-container">
            <img 
              src={loginImage} 
              alt="Login visual" 
              className="login-image"
              onError={(e) => {
                // Fallback if image fails to load
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            {/* Fallback content if image fails to load */}
            <div className="image-fallback">
              <h2>Welcome Back!</h2>
              <p>Sign in to continue your journey</p>
            </div>
          </div>
        </div>

        {/* Right side with form */}
        <div className="login-right">
          <Form
            layout="vertical"
            onFinish={onfinishHandler}
            className="login-form"
          >
            <h2 className="text-center">Welcome to Edu2Job</h2>
            
            {/* Email Input */}
            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, message: "Please enter your email!" }]}
            >
              <Input type="email" required placeholder="Enter your email" />
            </Form.Item>

            {/* Password Input with Eye Toggle */}
            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Please enter your password!" }]}
            >
              <Input
                type={passwordVisible ? "text" : "password"}
                required
                placeholder="Enter your password"
                suffix={
                  passwordVisible ? (
                    <EyeInvisibleOutlined onClick={togglePasswordVisibility} />
                  ) : (
                    <EyeOutlined onClick={togglePasswordVisibility} />
                  )
                }
              />
            </Form.Item>

            {/* Login Button */}
            <button className="btn btn-primary login-button" type="submit">
              Login
            </button>

            {/* Forgot Password and Register Buttons */}
            <div className="login-actions">
              <button
                className="btn-link"
                type="button"
                onClick={goToForgotPassword}
              >
                Forgot Password?
              </button>

              <button
                className="btn-link register-btn"
                type="button"
                onClick={goToRegister}
              >
                Create Account
              </button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default Login;