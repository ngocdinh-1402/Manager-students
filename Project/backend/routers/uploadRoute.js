const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const upload = multer({ dest: "temp/" }); // lưu tạm

// Nhận nhiều file, key "images"
router.post("/", upload.array("images"), async (req, res) => {
  try {
    const uploadedUrls = [];

    for (const file of req.files) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "bachhoaxanh",
      });
      uploadedUrls.push(result.secure_url);
    }

    res.json({ images: uploadedUrls }); // trả về mảng ảnh
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload lỗi" });
  }
});

module.exports = router;
