const express = require("express");
const User = require("../models/User");
const Post = require("../models/Post");

const router = express.Router();


// =========================
// PROFILE PAGE
// =========================
router.get("/profile/:id", async (req,res)=>{

    try{

        if(!req.session || !req.session.userId){
            return res.redirect("/login");
        }

        const profileUser =
            await User.findById(req.params.id);

        if(!profileUser){
            return res.send("User not found");
        }

        const posts =
            await Post.find({
                user:req.params.id
            }).sort({createdAt:-1});

        const loggedUser =
            await User.findById(req.session.userId);

        res.render("profile",{
            profileUser,
            posts,
            loggedUser
        });

    }
    catch(err){

        console.log(err);

        res.send("Profile error");

    }

});


// =========================
// EDIT PROFILE PAGE
// =========================
router.get("/edit-profile", async(req,res)=>{

    try{

        if(!req.session || !req.session.userId){
            return res.redirect("/login");
        }

        const user =
            await User.findById(req.session.userId);

        res.render("editProfile",{user});

    }
    catch(err){

        console.log(err);

        res.send("Edit profile error");

    }

});


// =========================
// UPDATE PROFILE
// =========================
router.post("/edit-profile", async(req,res)=>{

    try{

        if(!req.session || !req.session.userId){
            return res.redirect("/login");
        }

        await User.findByIdAndUpdate(
            req.session.userId,
            {
                bio:req.body.bio,
                profilePic:req.body.profilePic
            }
        );

        res.redirect(
            `/profile/${req.session.userId}`
        );

    }
    catch(err){

        console.log(err);

        res.send("Update profile error");

    }

});


// =========================
// FOLLOW / UNFOLLOW
// =========================
router.get("/follow/:id", async(req,res)=>{

    try{

        if(!req.session || !req.session.userId){
            return res.redirect("/login");
        }

        if(req.params.id === req.session.userId){

            return res.send(
                "You cannot follow yourself"
            );

        }

        const currentUser =
            await User.findById(req.session.userId);

        const targetUser =
            await User.findById(req.params.id);

        if(
            currentUser.following.includes(
                req.params.id
            )
        ){

            currentUser.following.pull(
                req.params.id
            );

            targetUser.followers.pull(
                req.session.userId
            );

        }
        else{

            currentUser.following.push(
                req.params.id
            );

            targetUser.followers.push(
                req.session.userId
            );

        }

        await currentUser.save();
        await targetUser.save();

        res.redirect(
            `/profile/${req.params.id}`
        );

    }
    catch(err){

        console.log(err);

        res.send("Follow system error");

    }

});

module.exports = router;