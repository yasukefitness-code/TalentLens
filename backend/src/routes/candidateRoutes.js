const express = require("express");

const router = express.Router();

const candidates = [];

router.post("/", (req, res) => {
  const { firstName, lastName, email, jobTitle, yearsOfExperience, skills } =
    req.body;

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
    yearsOfExperience: Number(yearsOfExperience) || 0,
    skills: Array.isArray(skills) ? skills : [],
    status: "Submitted",
    createdAt: new Date().toISOString(),
  };

  candidates.push(candidate);

  return res.status(201).json({
    message: "Candidate submitted successfully.",
    candidate,
  });
});

router.get("/", (req, res) => {
  return res.status(200).json({
    count: candidates.length,
    candidates,
  });
});

module.exports = router;
