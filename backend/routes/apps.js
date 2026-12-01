
const express = require("express");
const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// 1. Add App API
router.post("/add", authMiddleware, (req, res) => {
    try {
        const { app_name, app_description } = req.body;

        if (!app_name) {
            return res.status(400).json({
                message: "App name is required"
            });
        }

        const result = db.prepare(
            "INSERT INTO apps (user_id, app_name, app_description) VALUES (?, ?, ?)"
        ).run(
            req.user.id,
            app_name,
            app_description || ""
        );

        res.status(201).json({
            message: "App saved successfully",
            appId: result.lastInsertRowid
        });

    } catch (error) {
        res.status(500).json({
            message: "App save failed",
            error: error.message
        });
    }
});

// 2. Retrieve Apps API
router.get("/", authMiddleware, (req, res) => {
    try {
        const apps = db.prepare(
            "SELECT * FROM apps WHERE user_id = ?"
        ).all(req.user.id);

        res.json({
            message: "Apps retrieved successfully",
            totalApps: apps.length,
            apps: apps
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve apps",
            error: error.message
        });
    }
});
// 3. Update App API
router.put("/:id", authMiddleware, (req, res) => {
    try {
        const { app_name, app_description } = req.body;

        const result = db.prepare(
            `UPDATE apps
             SET app_name = ?, app_description = ?
             WHERE id = ? AND user_id = ?`
        ).run(
            app_name,
            app_description || "",
            req.params.id,
            req.user.id
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: "App not found"
            });
        }

        res.json({
            message: "App updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "App update failed",
            error: error.message
        });
    }
});
// 3. Delete App API
router.delete("/:id", authMiddleware, (req, res) => {
    try {
        const result = db.prepare(
            "DELETE FROM apps WHERE id = ? AND user_id = ?"
        ).run(req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "App not found"
            });
        }

        res.json({
            message: "App deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "App deletion failed",
            error: error.message
        });
    }
});

module.exports = router;
