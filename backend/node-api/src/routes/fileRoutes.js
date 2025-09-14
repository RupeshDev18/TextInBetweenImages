const express = require("express");
const router = express.Router();
const multer = require("multer");
const fileController = require("../controllers/fileController");

const upload = multer({ dest: "uploads/" });

router.post("/segment", upload.single("file"), fileController.segmentImage);

module.exports = router;
