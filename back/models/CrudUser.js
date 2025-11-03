const mongoose = require("mongoose");

const CrudUserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: Number,
  email: { type: String, required: true, unique: true },
  phoneNo: String,
});

module.exports = mongoose.model("CrudUser", CrudUserSchema);
