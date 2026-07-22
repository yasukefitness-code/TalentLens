const express = require("express");
const crypto = require("crypto");

const { getJobs, getJobById, addJob } = require("../data/jobStore");

const router = express.Router();

function cleanStringArray(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.map((value) => String(value).trim()).filter(Boolean);
}

function validateWeights(weights) {
  const requiredFields = [
    "requiredSkills",
    "preferredSkills",
    "experience",
    "education",
    "certifications",
  ];

  for (const field of requiredFields) {
    if (weights[field] === undefined || Number.isNaN(Number(weights[field]))) {
      return {
        valid: false,
        message: `Weight "${field}" must be a valid number.`,
      };
    }

    if (Number(weights[field]) < 0) {
      return {
        valid: false,
        message: "Scoring weights cannot be negative.",
      };
    }
  }

  const total = requiredFields.reduce(
    (sum, field) => sum + Number(weights[field]),
    0,
  );

  if (total !== 100) {
    return {
      valid: false,
      message: `Scoring weights must total 100. Current total: ${total}.`,
    };
  }

  return {
    valid: true,
  };
}

router.post("/", (req, res) => {
  const {
    jobTitle,
    description,
    requiredSkills,
    preferredSkills,
    minimumYearsExperience,
    educationRequirement,
    requiredCertifications,
    weights,
  } = req.body;

  if (!jobTitle?.trim()) {
    return res.status(400).json({
      message: "Job title is required.",
    });
  }

  if (!description?.trim()) {
    return res.status(400).json({
      message: "Job description is required.",
    });
  }

  if (!weights || typeof weights !== "object") {
    return res.status(400).json({
      message: "Scoring weights are required.",
    });
  }

  const weightValidation = validateWeights(weights);

  if (!weightValidation.valid) {
    return res.status(400).json({
      message: weightValidation.message,
    });
  }

  const job = {
    id: crypto.randomUUID(),

    jobTitle: jobTitle.trim(),

    description: description.trim(),

    requiredSkills: cleanStringArray(requiredSkills),

    preferredSkills: cleanStringArray(preferredSkills),

    minimumYearsExperience: Number(minimumYearsExperience) || 0,

    educationRequirement: educationRequirement?.trim() || "",

    requiredCertifications: cleanStringArray(requiredCertifications),

    weights: {
      requiredSkills: Number(weights.requiredSkills),
      preferredSkills: Number(weights.preferredSkills),
      experience: Number(weights.experience),
      education: Number(weights.education),
      certifications: Number(weights.certifications),
    },

    status: "Open",

    createdAt: new Date().toISOString(),
  };

  addJob(job);

  return res.status(201).json({
    message: "Job profile created successfully.",
    job,
  });
});

router.get("/", (req, res) => {
  const jobs = getJobs();

  return res.status(200).json({
    count: jobs.length,
    jobs,
  });
});

router.get("/:jobId", (req, res) => {
  const job = getJobById(req.params.jobId);

  if (!job) {
    return res.status(404).json({
      message: "Job profile not found.",
    });
  }

  return res.status(200).json({
    job,
  });
});

module.exports = router;
