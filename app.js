require('dotenv').config()

const express = require("express");
const path = require("path");
const userRouter = require("./routes/user");
const blogRouter = require("./routes/blog")
const {dbConnect} = require("./config");
const cookieParser = require("cookie-parser");
const {checkForAuthenticationCookie} = require("./middlewares/authentication")
const Blog = require("./models/blog");



const PORT = 8000;

const app = express();

dbConnect()
.then(() => console.log("database connected"));


app.set("view engine","ejs");
app.set("views",path.resolve("./views"));

app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.get("/", async (req,res) => {
    const allBlogs = await Blog.find({});
    return res.render("home", {
        user: req.user,
        blogs: allBlogs,


    });
});

app.use("/user",userRouter);
app.use("/blog",blogRouter);

app.listen(PORT, () => console.log("server started"));
