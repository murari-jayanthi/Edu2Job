import React, { useState } from "react";
import "../styles/RegisterStyles.css";
import { Form, Input, message } from "antd";
import { useDispatch } from "react-redux";
import { showLoading, hideLoading } from "../redux/features/alertSlice";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import loginImage from "../assets/logo.png";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [retypePasswordVisible, setRetypePasswordVisible] = useState(false);

  const onFinishHandler = async (values) => {
    try {
      dispatch(showLoading());
      const res = await axios.post("/api/v1/user/forgot-password", values);
      dispatch(hideLoading());

      if (res.data.success) {
        message.success("Password reset successfully");
        navigate("/login");
      } else {
        message.error(res.data.message || "Reset failed. Please try again.");
      }
    } catch (error) {
      dispatch(hideLoading());
      message.error(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="home-main-bg">
      <div className="login-container">
        <div className="login-left">
          <div className="image-container">
            <img
              src={loginImage}
              alt="Forgot Password visual"
              className="login-image"
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "block";
              }}
            />
            <div className="image-fallback">
              <h2>Forgot Password?</h2>
              <p>Reset your password to continue</p>
            </div>
          </div>
        </div>

        <div className="login-right">
          <Form layout="vertical" onFinish={onFinishHandler} className="login-form">
            <h2 className="text-center">Reset Password</h2>

            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, message: "Please enter your email" }]}
            >
              <Input type="email" required />
            </Form.Item>

            <Form.Item
              label="Security Answer (Your favourite Cricketer)"
              name="answer"
              rules={[{ required: true, message: "Please enter your security answer" }]}
            >
              <Input type="text" required placeholder="Example: dhoni" />
            </Form.Item>

            <Form.Item
              label="New Password"
              name="newPassword"
              rules={[{ required: true, message: "Please enter your new password" }]}
            >
              <Input.Password
                iconRender={(visible) =>
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                }
                visibilityToggle={{
                  visible: passwordVisible,
                  onVisibleChange: setPasswordVisible,
                }}
                required
              />
            </Form.Item>

            <Form.Item
              label="Retype New Password"
              name="retypePassword"
              dependencies={["newPassword"]}
              hasFeedback
              rules={[
                { required: true, message: "Please retype your new password" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("newPassword") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Passwords do not match!"));
                  },
                }),
              ]}
            >
              <Input.Password
                iconRender={(visible) =>
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                }
                visibilityToggle={{
                  visible: retypePasswordVisible,
                  onVisibleChange: setRetypePasswordVisible,
                }}
                required
              />
            </Form.Item>

            <button
              type="button"
              className="btn btn-success login-button"
              onClick={() => navigate("/login")}
              style={{ marginBottom: "10px" }}
            >
              Back to Login
            </button>
            <button className="btn btn-primary login-button" type="submit">
              Reset Password
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
