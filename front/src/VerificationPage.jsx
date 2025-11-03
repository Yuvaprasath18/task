import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, Button } from "antd";

const ShowVerification = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const link = location.state?.link;

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <Card style={{ width: 450, margin: "0 auto" }}>
        <h2>Verify Your Email</h2>

        {link ? (
          <>
            <p>Click the link below</p>
            <p style={{ wordWrap: "break-word", color: "blue" }}>{link}</p>

            <a href={link} target="_blank" rel="noopener noreferrer">
              <Button type="primary">Open Verification Link</Button>
            </a>
          </>
        ) : (
          <p>No verification link found.</p>
        )}

        <Button type="link" onClick={() => navigate("/login")} style={{ marginTop: 20 }}>
          Go to Login
        </Button>
      </Card>
    </div>
  );
};

export default ShowVerification;
