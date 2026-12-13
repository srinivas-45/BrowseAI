
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "BrowseAI Backend is running!"
    });
});

// Backend health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "Backend connected successfully"
    });
});

// Receive webpage content
app.post("/api/test", (req, res) => {

    const { title, content } = req.body;

    if (!content || !content.trim()) {
        return res.status(400).json({
            status: "error",
            message: "Webpage content is missing"
        });
    }

    console.log("Received webpage:", title);
    console.log("Content length:", content.length);

    res.json({
        status: "success",
        message: "Webpage successfully received by backend",
        title: title,
        characters: content.length
    });

});

// Start server
app.listen(PORT, () => {
    console.log(`BrowseAI server running on port ${PORT}`);
});
