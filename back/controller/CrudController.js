const { v4: uuid } = require("uuid");
const CrudUser = require("../models/CrudUser");

const searchUsers = async (req, res) => {
  try {
    const searchName = req.query.searchName?.trim() || "";
    const start = parseInt(req.query.startRow ?? 0, 10);
    const end = parseInt(req.query.endRow ?? 10, 10);
    const limit = Math.max(end - start, 0);

    let filter = {};
    if (searchName) {
      filter = {
        $or: [
          { name: { $regex: searchName, $options: "i" } },
          { email: { $regex: searchName, $options: "i" } },
          { phoneNo: { $regex: searchName, $options: "i" } },
        ],
      };
    }

    const users = await CrudUser.find(filter)
      .skip(start)
      .limit(limit)
      .select("name email phoneNo age");

    const lastRow = users.length < limit ? start + users.length : -1;
    res.json({ rows: users, lastRow });
  } catch (err) {
    console.error("Error searching users:", err);
    res.status(500).json({ error: err.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const start = parseInt(req.query.startRow ?? 0, 10);
    const end = parseInt(req.query.endRow ?? 10, 10);
    const limit = Math.max(end - start, 0);

    const users = await CrudUser.find().skip(start).limit(limit);
    const lastRow = users.length < limit ? start + users.length : -1;

    res.json({ rows: users, lastRow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createUsers = async (req, res) => {
  try {
    const { name, age, email, phoneNo } = req.body;

    const user = await CrudUser.create({
      id: uuid(),
      name,
      age,
      email,
      phoneNo,
    });

    const io = req.app.get("socketio");
    io.emit("userUpdated");

    res.status(201).json({ message: "User added", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateUsers = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedUser = await CrudUser.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!updatedUser) 
      return res.status(404).json({ error: "User not found" });

    const io = req.app.get("socketio");
    io.emit("userUpdated");

    res.json({ message: "User updated", user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteUsers = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await CrudUser.findByIdAndDelete(id);
    if (!deletedUser) 
      return res.status(404).json({ error: "User not found" });

    const io = req.app.get("socketio");
    io.emit("userUpdated");

    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getUsers, createUsers, updateUsers, deleteUsers, searchUsers };




// const express=require("express");
// const NodeCache=require("node-cache");
// const {v4: uuid} = require("uuid");

// const MyCache=new NodeCache();

// const getUsers=async(req,res)=>{
//   const users = MyCache.get("users") || [];
//   res.json({users});
// }

// const createUsers = async(req,res) =>{
//   const {name,age,email,phoneNo} = req.body
//   const newUser={id:uuid(),name,age,email,phoneNo};
//   const users= MyCache.get("users") || [];
//   users.push(newUser);
//   MyCache.set("users",users);
//   res.json({message:"User added successfully"})
// }

// const updateUsers = async(req,res)=>{
//   const {id}=req.params
//   const updatedUser=req.body

//   let users=MyCache.get("users") || [];
//   users=users.map((u)=>u.id === id ? {...u,...updatedUser} : u)
//   MyCache.set("users",users);
//   res.json({message:"User updated successfully"});
// }


// const deleteUsers = async(req,res)=>{
//   const {id}=req.params
//   const users=MyCache.get("users") || [];
//   const filtered=users.filter((u)=>u.id !== id)
//   MyCache.set("users",filtered);
//   res.json({message:"User deleted"})
// }



// module.exports = {
//   getUsers,
//   createUsers,
//   updateUsers,
//   deleteUsers
// };