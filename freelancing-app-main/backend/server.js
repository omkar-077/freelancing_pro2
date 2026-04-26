require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth")
const userMiddleware = require("./middleware/authMiddleware")
const projectRoutes = require("./routes/project")

const app = express();

// Middlewares
app.use(express.json());
const corsOrigins = (process.env.CORS_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
app.use(cors({
    origin: corsOrigins.length ? corsOrigins : true
}));
app.use(cors());
app.use("/auth", authRoutes);
app.use("/", projectRoutes);

// Test route
app.get('/', function (req, res) {
    res.send("API is running...")
})

app.get("/me", userMiddleware, function (req, res) {
    res.json({
        message: "Authenticated",
        user: req.user
    });
});

// mongoose connection
mongoose.connect(process.env.MONGO_URL, {
    serverSelectionTimeoutMS: 5000
})
    .then(function () {
        console.log("MongoDB connected")
    })
    .catch(function (err) {
        console.log("MongoDB connection error:", err?.message || err)
        console.log("Tip: start MongoDB locally or set MONGO_URL to MongoDB Atlas.")
    });

const PORT = process.env.PORT || 3000;

app.listen(PORT, function () {
    console.log(`Server running on ${PORT}`)
});