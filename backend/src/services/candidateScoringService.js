function normalizeValue(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function normalizeArray(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.map(normalizeValue).filter(Boolean);
}

function findMatchingSkills(candidateSkills, jobSkills) {
  const normalizedCandidateSkills = normalizeArray(candidateSkills);

  return jobSkills.filter((jobSkill) => {
    const normalizedJobSkill = normalizeValue(jobSkill);

    return normalizedCandidateSkills.some((candidateSkill) => {
      return (
        candidateSkill === normalizedJobSkill ||
        candidateSkill.includes(normalizedJobSkill) ||
        normalizedJobSkill.includes(candidateSkill)
      );
    });
  });
}

function calculateCategoryScore(matchedCount, totalCount, weight) {
  if (totalCount === 0) {
    return weight;
  }

  return (matchedCount / totalCount) * weight;
}

function candidateHasEducation(candidateEducation, requiredEducation) {
  if (!requiredEducation) {
    return true;
  }

  const candidateValue = normalizeValue(candidateEducation);
  const requirementValue = normalizeValue(requiredEducation);

  if (!candidateValue) {
    return false;
  }

  return (
    candidateValue.includes(requirementValue) ||
    requirementValue.includes(candidateValue)
  );
}

function scoreCandidate(candidate, job) {
  const requiredSkills = job.requiredSkills || [];
  const preferredSkills = job.preferredSkills || [];
  const requiredCertifications = job.requiredCertifications || [];

  const candidateSkills = candidate.skills || [];
  const candidateCertifications = candidate.certifications || [];

  const matchedRequiredSkills = findMatchingSkills(
    candidateSkills,
    requiredSkills,
  );

  const matchedPreferredSkills = findMatchingSkills(
    candidateSkills,
    preferredSkills,
  );

  const matchedCertifications = findMatchingSkills(
    candidateCertifications,
    requiredCertifications,
  );

  const missingRequiredSkills = requiredSkills.filter(
    (skill) => !matchedRequiredSkills.includes(skill),
  );

  const missingPreferredSkills = preferredSkills.filter(
    (skill) => !matchedPreferredSkills.includes(skill),
  );

  const missingCertifications = requiredCertifications.filter(
    (certification) => !matchedCertifications.includes(certification),
  );

  const weights = job.weights;

  const requiredSkillsScore = calculateCategoryScore(
    matchedRequiredSkills.length,
    requiredSkills.length,
    weights.requiredSkills,
  );

  const preferredSkillsScore = calculateCategoryScore(
    matchedPreferredSkills.length,
    preferredSkills.length,
    weights.preferredSkills,
  );

  const candidateExperience = Number(candidate.yearsOfExperience) || 0;

  const requiredExperience = Number(job.minimumYearsExperience) || 0;

  let experienceScore = 0;

  if (requiredExperience === 0) {
    experienceScore = weights.experience;
  } else {
    const experienceRatio = Math.min(
      candidateExperience / requiredExperience,
      1,
    );

    experienceScore = experienceRatio * weights.experience;
  }

  const educationRequirementMet = candidateHasEducation(
    candidate.education,
    job.educationRequirement,
  );

  const educationScore = educationRequirementMet ? weights.education : 0;

  const certificationScore = calculateCategoryScore(
    matchedCertifications.length,
    requiredCertifications.length,
    weights.certifications,
  );

  const totalWeightedScore =
    requiredSkillsScore +
    preferredSkillsScore +
    experienceScore +
    educationScore +
    certificationScore;

  const scoreOutOfTen = Number((totalWeightedScore / 10).toFixed(1));

  const explanation = [];

  explanation.push(
    `Candidate matches ${matchedRequiredSkills.length} of ${requiredSkills.length} required skills.`,
  );

  explanation.push(
    `Candidate matches ${matchedPreferredSkills.length} of ${preferredSkills.length} preferred skills.`,
  );

  if (candidateExperience >= requiredExperience) {
    explanation.push(
      `Candidate meets the minimum experience requirement of ${requiredExperience} years.`,
    );
  } else {
    explanation.push(
      `Candidate has ${candidateExperience} years of experience but the job requires ${requiredExperience} years.`,
    );
  }

  if (!job.educationRequirement) {
    explanation.push("No education requirement was configured.");
  } else if (educationRequirementMet) {
    explanation.push(
      `Candidate appears to meet the ${job.educationRequirement} education requirement.`,
    );
  } else {
    explanation.push(
      `The required education level "${job.educationRequirement}" was not detected.`,
    );
  }

  if (requiredCertifications.length === 0) {
    explanation.push("No certifications are required.");
  } else {
    explanation.push(
      `Candidate matches ${matchedCertifications.length} of ${requiredCertifications.length} required certifications.`,
    );
  }

  return {
    overallScore: scoreOutOfTen,

    weightedScore: Number(totalWeightedScore.toFixed(2)),

    maximumWeightedScore: 100,

    categoryScores: {
      requiredSkills: Number(requiredSkillsScore.toFixed(2)),
      preferredSkills: Number(preferredSkillsScore.toFixed(2)),
      experience: Number(experienceScore.toFixed(2)),
      education: Number(educationScore.toFixed(2)),
      certifications: Number(certificationScore.toFixed(2)),
    },

    matchedSkills: {
      required: matchedRequiredSkills,
      preferred: matchedPreferredSkills,
    },

    missingSkills: {
      required: missingRequiredSkills,
      preferred: missingPreferredSkills,
    },

    matchedCertifications,
    missingCertifications,
    educationRequirementMet,
    explanation,
  };
}

module.exports = {
  scoreCandidate,
};
