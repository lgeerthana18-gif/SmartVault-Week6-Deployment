
const express = require("express");
const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// 1. Save Link API
router.post("/add", authMiddleware, (req, res) => {
    try {
        const { link_name, url } = req.body;

        if (!link_name || !url) {
            return res.status(400).json({
                message: "Link name and URL are required"
            });
        }

        const result = db.prepare(
            "INSERT INTO links (user_id, link_name, url) VALUES (?, ?, ?)"
        ).run(req.user.id, link_name, url);

        res.status(201).json({
            message: "Link saved successfully",
            linkId: result.lastInsertRowid
        });

    } catch (error) {
        res.status(500).json({
            message: "Link save failed",
            error: error.message
        });
    }
});

// 2. Retrieve Links API
router.get("/", authMiddleware, (req, res) => {
    try {
        const links = db.prepare(
            "SELECT * FROM links WHERE user_id = ?"
        ).all(req.user.id);

        res.json({
            message: "Links retrieved successfully",
            totalLinks: links.length,
            links: links
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve links",
            error: error.message
        });
    }
});
// 3. Update Link API
router.put("/:id", authMiddleware, (req, res) => {
    try {
        const { link_name, url } = req.body;

        if (!link_name || !url) {
            return res.status(400).json({
                message: "Link name and URL are required"
            });
        }

        const result = db.prepare(
            `UPDATE links
             SET link_name = ?, url = ?
             WHERE id = ? AND user_id = ?`
        ).run(
            link_name,
            url,
            req.params.id,
            req.user.id
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Link not found"
            });
        }

        res.json({
            message: "Link updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Link update failed",
            error: error.message
        });
    }
});
// 3. Delete Link API
router.delete("/:id", authMiddleware, (req, res) => {
    try {
        const result = db.prepare(
            "DELETE FROM links WHERE id = ? AND user_id = ?"
        ).run(req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Link not found"
            });
        }

        res.json({
            message: "Link deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Link deletion failed",
            error: error.message
        });
    }
});

module.exports = router;
