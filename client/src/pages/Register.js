import React from "react";
import "../styles/RegisterStyles.css";
import { Form, Input, message } from "antd";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { showLoading, hideLoading } from "../redux/features/alertSlice";
import loginImage from "../assets/logo.png";

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const onfinishHandler = async (values) => {
    try {
      const formData = {
        name: values.name,
        email: values.email,
        password: values.password,
        answer: values.answer,
      };

      dispatch(showLoading());
      const res = await axios.post("/api/v1/user/register", formData);
      dispatch(hideLoading());

      if (res.data.success) {
        message.success("Registered Successfully!");
        navigate("/login");
      } else {
        message.error(res.data.message);
      }
    } catch (error) {
      dispatch(hideLoading());
      message.error(error.response?.data?.message || "Something Went Wrong");
    }
  };

  return (
    <div className="home-main-bg">
      <div className="login-container">
        <div className="login-left">
          <div className="image-container">
            <img
              src={loginImage}
              alt="Register visual"
              className="login-image"
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "block";
              }}
            />
            <div className="image-fallback">
              <h2>Welcome!</h2>
              <p>Create your account to get started</p>
            </div>
          </div>
        </div>

        <div className="login-right">
          <Form layout="vertical" onFinish={onfinishHandler} className="login-form">
            <h2 className="text-center">Register an Account</h2>

            <Form.Item
              label="Name"
              name="name"
              rules={[{ required: true, message: "Please enter your name!" }]}
            >
              <Input type="text" placeholder="User" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, message: "Please enter your email!" }]}
            >
              <Input type="email" placeholder="User@user.com" />
            </Form.Item>

            <Form.Item
              label="Your favourite Cricketer"
              name="answer"
              rules={[{ required: true, message: "Please enter your security question!" }]}
            >
              <Input type="text" placeholder="Example: dhoni" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[
                { required: true, message: "Please enter your password!" },
                { min: 8, message: "Password must be at least 8 characters long!" },
              ]}
            >
              <Input.Password />
            </Form.Item>

            <Form.Item
              label="Retype Password"
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Please retype your password!" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Passwords do not match!"));
                  },
                }),
              ]}
            >
              <Input.Password />
            </Form.Item>

            <button className="btn btn-primary login-button" type="submit">
              Register
            </button>

            <button
              className="btn btn-secondary login-button"
              type="button"
              onClick={() => navigate("/login")}
              style={{ marginTop: "10px" }}
            >
              Back to Login
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default Register;
