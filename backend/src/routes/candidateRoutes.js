const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const router = express.Router();

const candidates = [];

const uploadDirectory = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${path.extname(
      file.originalname,
    )}`;

    callback(null, uniqueName);
  },
});

const allowedMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(new Error("Only PDF, DOC, and DOCX files are allowed."));
    }

    callback(null, true);
  },
});

router.post("/", (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    jobTitle,
    yearsOfExperience,
    skills,
  } = req.body;

  if (!firstName || !lastName || !email || !jobTitle) {
    return res.status(400).json({
      message: "First name, last name, email, and job title are required.",
    });
  }

  const candidate = {
    id: crypto.randomUUID(),
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim().toLowerCase(),
    jobTitle: jobTitle.trim(),
    phone: phone?.trim() || "",
    yearsOfExperience: Number(yearsOfExperience) || 0,
    skills: Array.isArray(skills) ? skills : [],
    resume: null,
    status: "Submitted",
    createdAt: new Date().toISOString(),
  };

  candidates.push(candidate);

  return res.status(201).json({
    message: "Candidate submitted successfully.",
    candidate,
  });
});

router.post("/:candidateId/resume", upload.single("resume"), (req, res) => {
  const candidate = candidates.find(
    (item) => item.id === req.params.candidateId,
  );

  if (!candidate) {
    if (req.file?.path) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(404).json({
      message: "Candidate not found.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: "A résumé file is required.",
    });
  }

  candidate.resume = {
    originalName: req.file.originalname,
    storedName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedAt: new Date().toISOString(),
  };

  return res.status(200).json({
    message: "Résumé uploaded successfully.",
    candidate,
  });
});

router.get("/", (req, res) => {
  return res.status(200).json({
    count: candidates.length,
    candidates,
  });
});

router.get("/:candidateId", (req, res) => {
  const candidate = candidates.find(
    (item) => item.id === req.params.candidateId,
  );

  if (!candidate) {
    return res.status(404).json({
      message: "Candidate not found.",
    });
  }

  return res.status(200).json({
    candidate,
  });
});

module.exports = router;
