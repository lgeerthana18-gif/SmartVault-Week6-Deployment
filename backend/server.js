
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = require("./database");

// Authentication routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// File routes
const fileRoutes = require("./routes/files");
app.use("/api/files", fileRoutes);

// Links Routes
const linkRoutes = require("./routes/links");
app.use("/api/links", linkRoutes);

// Apps Routes
const appRoutes = require("./routes/apps");
app.use("/api/apps", appRoutes);

// JWT Authentication Middleware
const authMiddleware = require("./middleware/authMiddleware");

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to SmartVault Backend API",
        status: "Server Running Successfully"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        database: "Connected"
    });
});

// Protected Profile API
app.get("/api/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Protected API accessed successfully",
        user: req.user
    });
});

// Start server
const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`SmartVault Server running at http://localhost:${PORT}`);
    });
}

module.exports = app;