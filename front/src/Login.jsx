import React, { useState, useContext } from "react";
import { Card, Input, Button, Typography, message } from "antd";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { UserContext } from "./UserContext";

const { Title } = Typography;

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { setCurrentUser } = useContext(UserContext);

  const handleLogin = async () => {
    if (!email || !password) return;
    try {
      const res = await axios.post(
        "http://localhost:5000/api/userRoute/login",
        { email, password }
      );
      setCurrentUser(res.data);
      message.success("Logged in successfully!");
      setEmail("");
      setPassword("");
      setTimeout(() => {
        navigate("/userRoute");
      }, 300);
    } catch (err) {
      message.error(err.response?.data?.message || "Invalid data");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <Card style={{ width: 400 }}>
        <Title level={3} className="text-center mb-4">
          Login
        </Title>

          <input type="text" name="fakeuser" autoComplete="username" style={{ display: "none" }} />
  <input type="password" name="fakepass" autoComplete="new-password" style={{ display: "none" }} />

        <Input
          placeholder="Enter email"
          value={email}
          autoComplete="off"
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginBottom: 10 }}
        />

        <Input.Password
          placeholder="Enter password"
          value={password}
          autoComplete="off"
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: 10 }}
        />

        <Button
          type="primary"
          block
          onClick={handleLogin}
          style={{ marginBottom: 10 }}
        >
          Login
        </Button>

        <Button type="link" block onClick={() => navigate("/signup")}>
          Don’t have account? Sign Up
        </Button>
      </Card>
    </div>
  );
};

export default Login;
