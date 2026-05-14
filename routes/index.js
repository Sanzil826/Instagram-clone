var express = require("express");
var router = express.Router();
const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const upload = require("../routes/multer");
const postModel =require("../models/postModel");
/* GET home page. */
router.get("/", function (req, res, next) {
  res.render("index", { errors: req.flash("errors") });
});

router.get("/login", function (req, res, next) {
  res.render("login", { errors: req.flash("errors") });
});

router.get("/feed", isLoggedIn ,async function (req, res, next) {
  let post = await postModel.find();
  res.render("feed", { post });
});

router.get("/userprofile", isLoggedIn ,async function (req, res, next) {
  let user = await userModel.findOne({email: req.user.email}).populate("post");
  res.render("userprofile",{user});
});

router.get("/logout", (req,res) => {
  res.cookie("token", "");
  res.redirect("/login");
});

router.post("/upload", isLoggedIn ,upload.single("file"), async function (req, res, next) {
  if(!req.file){
    return res.status(404).send("No files were uploaded");
  }
  let user = await userModel.findOne({email: req.user.email});
  console.log(req.file);
  let post = await postModel.create({
    image: req.file.filename,
    imageText: req.body.caption,
    user: user._id
  });
  user.post.push(post._id);
  await user.save();
  req.flash("errors","uploaded sucessfully");
  res.redirect("/userprofile");
  
})

router.post("/register", async function (req, res, next) {
  try {
    let { username, email, password, fullname } = req.body;
    let user = await userModel.findOne({ email });
    if (!user) {
      bcrypt.genSalt(10, function (err, salt) {
        bcrypt.hash(password, salt, async function (err, hash) {
          let createdUser = await userModel.create({
            username,
            password: hash,
            email,
            fullname,
          });
        });
      });
      let token = jwt.sign({ email }, "secret");
      res.cookie("token", token);
      res.redirect("/feed");
    } else {
      req.flash("errors", "user already exists");
      return res.redirect("/");
    }
  } catch (err) {
    res.send(err.message);
  }
});

router.post("/login", async function (req, res, next) {
  try {
    let { email, password } = req.body;
    let user = await userModel.findOne({ email });
    if (!user) {
      req.flash("errors", "User doesnot exists");
      return res.redirect("/");
    }
    bcrypt.compare(password, user.password, function (err, result) {
      if (result) {
        let token = jwt.sign({ email }, "secret");
        res.cookie("token", token);
        res.redirect("/feed");
      } else {
        req.flash("errors", "Password or usename is incorrect");
        return res.redirect("/login");
      }
    });
  } catch (err) {
    res.send(err.message);
  }
});


function isLoggedIn(req, res, next) {
  try {
    if (!req.cookies.token) {
      res.redirect("/login");
    } else {
      let data = jwt.verify(req.cookies.token, "secret");
      req.user = data;
      next();
    }
  } catch (err) {
    res.send(err.message);
  }
}

module.exports = router;
