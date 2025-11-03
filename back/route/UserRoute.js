const express = require("express");
const router = express.Router();
const {
  getUsers,
  signupUser,
  loginUser,
  verifyToken,
  verifyEmail,
} = require("../controller/UserController");
const upload = require("../middleware/profile");


router.get("/", verifyToken, getUsers);
router.post("/signup",upload.single("profileImage"), signupUser);
router.post("/login", loginUser);
router.get("/verify-email/:token",verifyEmail);

module.exports = router;
