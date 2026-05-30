const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const Comment = require("../models/Comment");
const router = express.Router();


// =========================
// FEED ROUTE (THIS WAS MISSING)
// =========================
router.get("/feed", async (req, res) => {
    try {
        if (!req.session || !req.session.userId) {
            return res.redirect("/login");
        }

        const posts = await Post.find()
            .populate("user")
            .sort({ createdAt: -1 });

        const comments = await Comment.find()
            .populate("user");

        const user = await User.findById(req.session.userId);

        res.render("feed", { posts, comments, user });

    } catch (err) {
        console.log(err);
        res.send("Error loading feed");
    }
});

// =========================
// CREATE POST
// =========================
router.post("/create", async (req, res) => {
    try {
        await Post.create({
            content: req.body.content,
            image: req.body.image,
            user: req.session.userId
        });

        res.redirect("/feed");

    } catch (err) {
        console.log(err);
        res.send("Error creating post");
    }
});


// =========================
// DELETE POST
// =========================
router.get("/delete/:id", async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        res.redirect("/feed");
    } catch (err) {
        res.send("Error deleting post");
    }
});

//like
router.get("/like/:id", async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        const userId = req.session.userId;

        if (!userId) return res.redirect("/login");

        const alreadyLiked = post.likes.includes(userId);

        if (alreadyLiked) {
            post.likes.pull(userId);
        } else {
            post.likes.push(userId);
        }

        await post.save();

        res.redirect("/feed");

    } catch (err) {
        console.log(err);
        res.send("Like error");
    }
});

//comments
router.post("/comment/:id", async (req, res) => {
    try {
        await Comment.create({
            text: req.body.text,
            user: req.session.userId,
            post: req.params.id
        });

        res.redirect("/feed");

    } catch (err) {
        console.log(err);
        res.send("Comment error");
    }
});

router.get("/edit-post/:id", async(req,res)=>{

    try{

        const post =
            await Post.findById(req.params.id);

        if(
            post.user.toString() !==
            req.session.userId
        ){
            return res.send(
                "Unauthorized"
            );
        }

        res.render(
            "editPost",
            {post}
        );

    }
    catch(err){

        console.log(err);

        res.send("Edit page error");

    }

});

router.post("/edit-post/:id", async(req,res)=>{

    try{

        const post =
            await Post.findById(req.params.id);

        if(
            post.user.toString() !==
            req.session.userId
        ){
            return res.send(
                "Unauthorized"
            );
        }

        await Post.findByIdAndUpdate(
            req.params.id,
            {
                content:req.body.content,
                image:req.body.image
            }
        );

        res.redirect("/feed");

    }
    catch(err){

        console.log(err);

        res.send("Update post error");

    }

});
router.get(
"/delete-comment/:id",

async(req,res)=>{

    try{

        const comment =
            await Comment.findById(
                req.params.id
            );

        if(
            comment.user.toString() !==
            req.session.userId
        ){
            return res.send(
                "Unauthorized"
            );
        }

        await Comment.findByIdAndDelete(
            req.params.id
        );

        res.redirect("/feed");

    }
    catch(err){

        console.log(err);

        res.send(
            "Delete comment error"
        );

    }

});

router.get("/my-posts", async(req,res)=>{

    try{

        const posts =
            await Post.find({

                user:req.session.userId

            })
            .populate("user")
            .sort({createdAt:-1});

        const user =
            await User.findById(
                req.session.userId
            );

        res.render(
            "myPosts",
            {posts,user}
        );

    }
    catch(err){

        console.log(err);

        res.send(
            "My posts error"
        );

    }

});


module.exports = router;