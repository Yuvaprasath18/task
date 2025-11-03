import React from "react";
import Navbar from "./Navbar";

const AppLayout = ({ children }) => {
  return (
    <>
      <Navbar />
      <div style={{ padding: "20px" }}>{children}</div>
    </>
  );
};

export default AppLayout;
