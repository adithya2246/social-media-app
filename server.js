require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const methodOverride = require("method-override");
const profileRoutes =
require("./routes/profileRoutes");
const connectDB = require("./config/db");

// ROUTES
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();


// ============================
// DATABASE CONNECTION
// ============================
connectDB();


// ============================
// MIDDLEWARE
// ============================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(methodOverride("_method"));

app.use(express.static("public"));
app.use("/",profileRoutes);


// ============================
// VIEW ENGINE
// ============================

app.set("view engine", "ejs");


// ============================
// SESSION CONFIGURATION
// ============================

app.use(
    session({
        secret: process.env.SESSION_SECRET,

        resave: false,

        saveUninitialized: false,

        store: new MongoStore({
            mongoUrl: process.env.MONGO_URI
        }),

        cookie: {
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);


// ============================
// ROUTES
// ============================

app.use("/", authRoutes);

app.use("/", postRoutes);


// ============================
// HOME ROUTE
// ============================

app.get("/", (req, res) => {

    if (req.session.userId) {
        return res.redirect("/feed");
    }

    res.redirect("/login");

});


// ============================
// DEBUG SESSION ROUTE
// (optional)
// ============================

app.get("/debug-session", (req, res) => {

    res.json(req.session);

});


app.use((err,req,res,next)=>{

    console.error(err.stack);

    res.status(500).send(
        "Something went wrong!"
    );

});
// ============================
// START SERVER
// ============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(`🚀 Server running on port ${PORT}`);

});