const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const {
  getCandidates,
  getCandidateById,
  addCandidate,
} = require("../data/candidateStore");

const { getJobById } = require("../data/jobStore");

const { scoreCandidate } = require("../services/candidateScoringService");

const router = express.Router();

const uploadDirectory = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname);

    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${extension}`;

    callback(null, uniqueName);
  },
});

const allowedMimeTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(new Error("Only PDF and DOCX files are allowed."));
    }

    callback(null, true);
  },
});

function cleanStringArray(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.map((value) => String(value).trim()).filter(Boolean);
}

router.post("/", (req, res) => {
  const {
    jobId,
    firstName,
    lastName,
    email,
    phone,
    jobTitle,
    yearsOfExperience,
    skills,
    education,
    certifications,
  } = req.body;

  if (!jobId) {
    return res.status(400).json({
      message: "A job profile must be selected.",
    });
  }

  const job = getJobById(jobId);

  if (!job) {
    return res.status(404).json({
      message: "The selected job profile was not found.",
    });
  }

  if (!firstName?.trim() || !lastName?.trim()) {
    return res.status(400).json({
      message: "First name and last name are required.",
    });
  }

  if (!email?.trim()) {
    return res.status(400).json({
      message: "Email is required.",
    });
  }

  const candidateData = {
    jobId,

    firstName: firstName.trim(),

    lastName: lastName.trim(),

    email: email.trim().toLowerCase(),

    phone: phone?.trim() || "",

    jobTitle: jobTitle?.trim() || "",

    yearsOfExperience: Number(yearsOfExperience) || 0,

    skills: cleanStringArray(skills),

    education: education?.trim() || "",

    certifications: cleanStringArray(certifications),
  };

  const score = scoreCandidate(candidateData, job);

  const candidate = {
    id: crypto.randomUUID(),

    ...candidateData,

    job: {
      id: job.id,
      jobTitle: job.jobTitle,
    },

    score,

    resume: null,

    status: "Scored",

    createdAt: new Date().toISOString(),
  };

  addCandidate(candidate);

  return res.status(201).json({
    message: "Candidate submitted and scored successfully.",
    candidate,
  });
});

router.post("/:candidateId/resume", upload.single("resume"), (req, res) => {
  const candidate = getCandidateById(req.params.candidateId);

  if (!candidate) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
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
  const candidates = getCandidates();

  return res.status(200).json({
    count: candidates.length,
    candidates,
  });
});

router.get("/:candidateId", (req, res) => {
  const candidate = getCandidateById(req.params.candidateId);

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
