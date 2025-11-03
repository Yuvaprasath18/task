const express = require("express");
const {getUsers,createUsers,updateUsers,deleteUsers,searchUsers} = require ("../controller/CrudController");

const router = express.Router();
router.get("/search", searchUsers);
router.get("/", getUsers);
router.post("/", createUsers);
router.put("/:id", updateUsers);
router.delete("/:id", deleteUsers);


module.exports = router;