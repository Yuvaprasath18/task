const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const CrudRoutes = require("./route/CrudRoute");
const userRoutes = require("./route/UserRoute");

const fs = require("fs");
const path = require("path");

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log("uploads folder created automatically");
}


const app = express();
app.use(cors());
app.use(express.json());
connectDB();

app.use("/api/users", CrudRoutes);
app.use("/api/userRoute", userRoutes);
app.use("/uploads",express.static("uploads"));
app.use("/api/userRoute", userRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

app.set("socketio", io);

let onlineUsers = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("login", (user) => {
    onlineUsers.push({ socketId: socket.id, user });
    socket.broadcast.emit("newUserNotification", user);
  });

  socket.on("disconnect", () => {
    onlineUsers = onlineUsers.filter((u) => u.socketId !== socket.id);
    console.log("User disconnected:", socket.id);
  });
});

const PORT = 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
