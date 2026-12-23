const express = require("express");
const { rateLimit } = require("express-rate-limit");
const router = express.Router();
const { uploadMainImage } = require("../controllers/mainImages");

const uploadMainImageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // max 20 uploads per window per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many upload requests, please try again later." },
});

router.route("/").post(uploadMainImageLimiter, uploadMainImage);

module.exports = router;
