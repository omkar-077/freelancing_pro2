const express = require("express");
const router = express.Router();

const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose");

router.post("/signup", async function (req, res) {
    try{
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                message: "Database not connected",
                error: "Start MongoDB locally or set MONGO_URL to MongoDB Atlas"
            });
        }
        const username = req.body.username;
        const password = req.body.password;
        const role = req.body.role;

        if (!username || !password || !role) {
            return res.status(400).json({ message: "username, password, role are required" });
        }

        const userExists = await User.findOne({username});
        if (userExists) {
            return res.status(400).json({
                message: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            username: username,
            password: hashedPassword,
            role: role
        });

        await user.save();

        res.json({
            message: "User created successfully"
        })
    } catch (err) {
        res.status(500).json({
            message: "Error creating user",
            error: err.message
        });
    }
})

router.post("/login", async function (req, res) {
    try{
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                message: "Database not connected",
                error: "Start MongoDB locally or set MONGO_URL to MongoDB Atlas"
            });
        }
        const username = req.body.username;
        const password = req.body.password;

        if (!username || !password) {
            return res.status(400).json({ message: "username and password are required" });
        }

        const user = await User.findOne({username});
        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign({
            userId: user._id,
            role: user.role
        }, process.env.JWT_SECRET)

        res.json({
            message: "Login successful",
            token: token,
            user: {
                userId: user._id,
                username: user.username,
                role: user.role
            }
        });

    } catch (err) {
        res.status(500).json({
            message: "Login error",
            error: err.message
        })
    }
})

module.exports = router;