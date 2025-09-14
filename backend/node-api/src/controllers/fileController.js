const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

exports.segmentImage = async (req, res) => {
    try {
        const file = req.file; // assuming multer handles uploads
        const filePath = path.join(__dirname, "../../uploads", file.filename);

        // prepare form-data for Python API
        const formData = new FormData();
        formData.append("file", fs.createReadStream(filePath));
        formData.append("return_type", "cutout");

        const response = await axios.post("http://localhost:5003/segment", formData, {
            headers: formData.getHeaders(),
        });

        // TODO: Save response.data to DB (file info + masks)
        // For now, just return to frontend
        res.json(response.data);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Segmentation failed" });
    }
};
