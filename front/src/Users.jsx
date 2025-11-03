import { useEffect, useContext, useState } from "react";
import { UserContext } from "./UserContext";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";

const Users = () => {
  const { currentUser} = useContext(UserContext);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate("/", { replace: true });
      return;
    }

    const socket = io("http://localhost:5000");

    socket.emit("login", currentUser.user);

    socket.on("newUserNotification", (newUser) => {
      setNotifications((prev) => [...prev, `${newUser.email} logged in`]);
    });

    return () => {
      socket.disconnect();
    };
  }, [currentUser, navigate]);

  return (
    <div>
      <h2>Welcome, {currentUser?.user.email}</h2>
      {notifications.map((note, idx) => (
        <div
          key={idx}
          style={{ background: "#f0f0f0", padding: "5px", margin: "5px 0", color:"#1274ebff" }}
        >
          {note}
        </div>
      ))}
    </div>
  );
};

export default Users;
