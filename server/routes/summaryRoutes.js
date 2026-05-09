const express = require("express");

const router = express.Router();

const upload = require("../utils/upload");

const {
  summarizeText,
} = require("../controllers/summaryController");

router.post(
  "/summarize",
  upload.single("pdf"),
  summarizeText
);

module.exports = router;