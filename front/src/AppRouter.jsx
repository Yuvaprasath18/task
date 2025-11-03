import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import App from "./App";
import Project from "./project";
import Login from "./Login";
import SignUp from "./SignUp";
import { UserContext } from "./UserContext";
import Users from "./Users";
import AppLayout from "./AppLayout";
import ShowVerification from "./VerificationPage";
import VerifyEmail from "./VerifyEmail";

const PrivateRoute = ({ children }) => {
  const { currentUser } = useContext(UserContext);
  return currentUser ? children : <Navigate to="/" />;
};

const AppRouter = () => {
  return (
    <Router>
      <Routes>
        <Route
          path="/users"
          element={
            <PrivateRoute>
              <AppLayout>
              <App />
             </AppLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <PrivateRoute>
              <AppLayout>
                 <Project />
           </AppLayout>
            </PrivateRoute>
          }
        />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/" element={<Login />} />
        <Route path="/userRoute" element={
          <PrivateRoute>
            <AppLayout>
                <Users />
            </AppLayout>
          </PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/show-verification" element={<ShowVerification />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
      </Routes>
    </Router>
  );
};

export default AppRouter;
