import React from "react";
import { Layout, Menu, Avatar, Dropdown, Space } from "antd";
import { useNavigate } from "react-router-dom";
import { UserOutlined } from "@ant-design/icons";

const { Header } = Layout;

const Navbar = () => {
  const navigate = useNavigate();

  const items = [
    { key: "1", label: "Dashboard", onClick: () => navigate("/userRoute") },
    { key: "2", label: "Users", onClick: () => navigate("/users") },
    { key: "3", label: "Projects", onClick: () => navigate("/projects") },
  ];

  const profileMenu = {
    items: [
      { key: "profile", label: "My Profile", onClick: () => navigate("/profile") },
      { key: "logout", label: "Logout", onClick: () => navigate("/login") },
    ],
  };

  const profileImg = sessionStorage.getItem("userImage") || null;

  return (
    <Header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#03498bff",
        padding: "0 20px",
      }}
    >
      <Menu
        mode="horizontal"
        theme="dark"
        items={items}
        style={{
          flex: 1,
          backgroundColor: "transparent",
          fontWeight: "bold",
        }}
      />
      <Dropdown menu={profileMenu} placement="bottomRight">
        <Space>
          <Avatar
            size="large"
            src={profileImg ? `http://localhost:5000/uploads/${profileImg}` : null}
            icon={!profileImg && <UserOutlined />}
            style={{
              cursor: "pointer",
              border: "2px solid white",
              backgroundColor: "#1677ff",
            }}
          />
        </Space>
      </Dropdown>
    </Header>
  );
};

export default Navbar;
