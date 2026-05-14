const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/instagram");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type:String,
    required: true,
    unique: true
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  dp: String,
  fullname: {
    type: String,
    required: true,
  },
  post: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "post",
  }],
});


module.exports = mongoose.model("user", userSchema);