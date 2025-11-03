const jwt = require("jsonwebtoken");
const User = require("../models/User");
const nodemailer=require("nodemailer");

const SECRET_KEY = "secret_key";

const transporter=nodemailer.createTransport(
  {
      host: "smtp.gmail.com",
  port: 465,
  secure: true,
    auth:{
  user:"davidjilla8031@gmail.com",
  pass:"hbdklsgonsuplcnc",
},

  }
);

const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const signupUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const profileImage=req.file ? req.file.filename:null;

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "User already exists" });

    const newUser = new User({ email, password,profileImage });
    await newUser.save();
  
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

  const verificationLink=`http://localhost:5173/verify-email/${token}`;

    const mailOptions={
      from:"davidjilla8031@gmail.com",
      to:newUser.email,
      subject:`Verify your email ${newUser.email}`,
      html:`
      <h3> Welcome ${newUser.email}</h3>
        <p>Click the link below to verify your email:</p>
        <a href="${verificationLink}">Verify My Email</a>
        <p style="font-size: 12px; color: gray;">Sent at: ${new Date().toLocaleString()}</p>
`,
    }

    await transporter.sendMail(mailOptions);



    // res.status(201).json({
    //   message: "Signup successful",
    //   user: newUser,
    //   token,
    // });

       res.status(201).json({
      message: "Signup successful.", 
    });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ message: err.message });
  }
};


const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    if (!token) return res.status(400).json({ message: "Missing token" });

    const decoded = jwt.verify(token, SECRET_KEY);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.verified = true;
    await user.save();

    res.status(200).json({ message: "Email verified successfully!" });
  } catch (err) {
    console.error("Verification Error:", err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};



const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

        if (!user.verified)
      return res.status(403).json({ message: "Please verify your email." });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", user, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token)
    return res.status(401).json({ message: "Access denied. No token provided." });

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token." });
  }
};

module.exports = { signupUser, loginUser, getUsers, verifyToken,verifyEmail };




// const { v4: uuid } = require("uuid");

// let users = [];

// const getUsers = (req, res) => {
//   res.json(users);
// };

// const signupUser = (req, res) => {
//   const { email, password } = req.body;
//   const exists = users.find((u) => u.email === email);
//   if (exists) 
//     return res.status(400).json({ message: "User already exists" });

//   const newUser = { id: uuid(), email, password };
//   users.push(newUser);

//   const io = req.app.get("socketio");
//   if (io) 
//     io.emit("new-user", { email: newUser.email });

//   res.status(201).json(newUser);
// };

// const loginUser = (req, res) => {
//   const { email, password } = req.body;
//   const user = users.find((u) => u.email === email && u.password === password);

//   if (!user)
//      return res.status(400).json({ message: "Invalid credentials" });

//   const io = req.app.get("socketio");
//   if (io) 
//     io.emit("user-login", { email: user.email });

//   res.json(user);
// };

// module.exports = {
//   getUsers,
//   signupUser,
//   loginUser,
//   users,
// };
