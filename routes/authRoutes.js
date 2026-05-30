const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();


// =========================
// REGISTER PAGE
// =========================
router.get("/register", (req, res) => {
    res.render("register");
});


// =========================
// REGISTER USER
// =========================
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.send("User already exists");
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });

        req.session.userId = newUser._id;

        return res.redirect("/feed");

    } catch (err) {
        console.error(err);
        return res.send("Error registering user");
    }
});


// =========================
// LOGIN PAGE
// =========================
router.get("/login", (req, res) => {
    res.render("login");
});


// =========================
// LOGIN USER
// =========================
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("Invalid email or password");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.send("Invalid email or password");
        }

        req.session.userId = user._id;

        return res.redirect("/feed");

    } catch (err) {
        console.error(err);
        return res.send("Login error");
    }
});


// =========================
// LOGOUT
// =========================
router.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});

module.exports = router;