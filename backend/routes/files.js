
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create uploads folder
const uploadFolder = process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// File storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

// 1. Upload File API
router.post("/upload", authMiddleware, upload.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            });
        }

        const result = db.prepare(
            `INSERT INTO files (user_id, file_name, file_type, file_path)
             VALUES (?, ?, ?, ?)`
        ).run(
            req.user.id,
            req.file.originalname,
            req.file.mimetype,
            req.file.path
        );

        res.status(201).json({
            message: "File uploaded successfully",
            fileId: result.lastInsertRowid,
            fileName: req.file.originalname
        });

    } catch (error) {
        res.status(500).json({
            message: "File upload failed",
            error: error.message
        });
    }
});

// 2. Retrieve Active Files API
router.get("/", authMiddleware, (req, res) => {
    try {
        const files = db.prepare(
            "SELECT * FROM files WHERE user_id = ? AND deleted = 0"
        ).all(req.user.id);

        res.status(200).json({
            message: "Files retrieved successfully",
            totalFiles: files.length,
            files
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve files",
            error: error.message
        });
    }
});

// 3. Recently Deleted / Trash API
router.get("/trash", authMiddleware, (req, res) => {
    try {
        const files = db.prepare(
            "SELECT * FROM files WHERE user_id = ? AND deleted = 1"
        ).all(req.user.id);

        res.json({
            message: "Trash retrieved successfully",
            totalFiles: files.length,
            files
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve trash",
            error: error.message
        });
    }
});

// 4. Download File API
router.get("/download/:id", authMiddleware, (req, res) => {
    try {
        const file = db.prepare(
            "SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted = 0"
        ).get(req.params.id, req.user.id);

        if (!file) {
            return res.status(404).json({ message: "File not found" });
        }

        res.download(file.file_path, file.file_name);
    } catch (error) {
        res.status(500).json({
            message: "File download failed",
            error: error.message
        });
    }
});

// 5. Preview File API
router.get("/preview/:id", authMiddleware, (req, res) => {
    try {
        const file = db.prepare(
            "SELECT * FROM files WHERE id = ? AND user_id = ? AND deleted = 0"
        ).get(req.params.id, req.user.id);

        if (!file) {
            return res.status(404).json({ message: "File not found" });
        }

        res.setHeader("Content-Disposition", "inline");
        res.setHeader("Content-Type", file.file_type || "application/octet-stream");
        res.sendFile(file.file_path);
    } catch (error) {
        res.status(500).json({
            message: "File preview failed",
            error: error.message
        });
    }
});

// 6. Update File Name API
router.put("/:id", authMiddleware, (req, res) => {
    try {
        const { file_name } = req.body;

        if (!file_name) {
            return res.status(400).json({
                message: "File name is required"
            });
        }

        const result = db.prepare(
            "UPDATE files SET file_name = ? WHERE id = ? AND user_id = ? AND deleted = 0"
        ).run(file_name, req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: "File not found" });
        }

        res.json({ message: "File name updated successfully" });
    } catch (error) {
        res.status(500).json({
            message: "File update failed",
            error: error.message
        });
    }
});

// 7. Soft Delete File API
router.delete("/:id", authMiddleware, (req, res) => {
    try {
        const result = db.prepare(
            "UPDATE files SET deleted = 1 WHERE id = ? AND user_id = ? AND deleted = 0"
        ).run(req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: "File not found" });
        }

        res.json({ message: "File moved to Recently Deleted" });
    } catch (error) {
        res.status(500).json({
            message: "File deletion failed",
            error: error.message
        });
    }
});

// 8. Restore File API
router.patch("/:id/restore", authMiddleware, (req, res) => {
    try {
        const result = db.prepare(
            "UPDATE files SET deleted = 0 WHERE id = ? AND user_id = ? AND deleted = 1"
        ).run(req.params.id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: "Deleted file not found" });
        }

        res.json({ message: "File restored successfully" });
    } catch (error) {
        res.status(500).json({
            message: "File restore failed",
            error: error.message
        });
    }
});

module.exports = router;