const express = require("express");
const multer = require("multer");

const { extractResumeText } = require("../services/resumeTextService");

const { parseResumeText } = require("../services/resumeParserService");

const router = express.Router();

const allowedMimeTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(new Error("Only PDF and DOCX résumés can be analyzed."));
    }

    callback(null, true);
  },
});

router.post("/parse", upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "A résumé file is required.",
      });
    }

    const extractedText = await extractResumeText(req.file);

    if (!extractedText.trim()) {
      return res.status(422).json({
        message:
          "No readable text was found. The résumé may be a scanned image.",
      });
    }

    const parsedResume = parseResumeText(extractedText);

    return res.status(200).json({
      message: "Résumé analyzed successfully.",
      file: {
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
      },
      ...parsedResume,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
