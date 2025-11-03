import React, { useState, useContext } from "react";
import { Card, Input, Button, Typography, message, Avatar } from "antd";
import { UserOutlined, CameraOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { UserContext } from "./UserContext";

const { Title } = Typography;

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();
  const { setCurrentUser } = useContext(UserContext);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !confirmPassword) {
      message.error("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      message.error("Passwords do not match");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("password", password);
      if (profileImage) formData.append("profileImage", profileImage);

      const res = await axios.post(
        "http://localhost:5000/api/userRoute/signup",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      sessionStorage.setItem("userImage", res.data.user.profileImage);
      sessionStorage.setItem("token", res.data.token);

      setCurrentUser(res.data.user);
      message.success("Signed up successfully!");
     navigate("/show-verification", {
  state: { link: res.data.verifyLink },
});
    } catch (err) {
      message.error(err.response?.data?.message || "Something went wrong!");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <Card style={{ width: 400, textAlign: "center" }}>
        <form autoComplete="off">
          <Title level={3}>Create Account</Title>

          <div
            style={{
              position: "relative",
              display: "inline-block",
              marginBottom: 20,
            }}
          >
            <Avatar
              size={100}
              src={preview}
              icon={!preview && <UserOutlined />}
              style={{ border: "2px solid #1890ff" }}
            />
            <label
              htmlFor="uploadInput"
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                backgroundColor: "#1890ff",
                borderRadius: "50%",
                padding: 8,
                cursor: "pointer",
                color: "white",
              }}
            >
              <CameraOutlined />
            </label>
            <input
              id="uploadInput"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </div>

          <Input
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ marginBottom: 10 }}
            autoComplete="new-email"
          />

          <Input.Password
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ marginBottom: 10 }}
            autoComplete="new-password"
          />

          <Input.Password
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={{ marginBottom: 15 }}
            autoComplete="new-password"
          />

          <Button type="primary" block onClick={handleSignUp}>
            Sign Up
          </Button>

          <Button type="link" block onClick={() => navigate("/login")}>
            Already have an account? Login
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default SignUp;
