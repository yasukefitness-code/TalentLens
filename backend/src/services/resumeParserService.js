const COMMON_SKILLS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Angular",
  "Vue",
  "Node.js",
  "Express",
  "Python",
  "Java",
  "C#",
  ".NET",
  "C++",
  "HTML",
  "CSS",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "Oracle",
  "MongoDB",
  "DynamoDB",
  "AWS",
  "Azure",
  "Google Cloud",
  "Docker",
  "Kubernetes",
  "Terraform",
  "Git",
  "GitHub",
  "GitLab",
  "REST API",
  "GraphQL",
  "Linux",
  "Jenkins",
  "CI/CD",
  "Agile",
  "Scrum",
  "Machine Learning",
  "Artificial Intelligence",
  "Amazon Bedrock",
  "Amazon S3",
  "AWS Lambda",
  "API Gateway",
  "CloudFormation",
  "CloudWatch",
  "Cybersecurity",
  "CompTIA Security+",
  "CompTIA A+",
  "Network+",
  "Project Management",
  "Microsoft Excel",
  "Power BI",
  "Tableau",
];

const JOB_TITLE_WORDS = [
  "developer",
  "engineer",
  "analyst",
  "manager",
  "administrator",
  "architect",
  "consultant",
  "specialist",
  "technician",
  "coordinator",
  "director",
  "designer",
  "scientist",
  "recruiter",
  "accountant",
  "supervisor",
  "lead",
];

function normalizeText(text) {
  return text
    .replace(/\r/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getLines(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function extractEmail(text) {
  const match = text.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i);

  return match?.[0]?.toLowerCase() || "";
}

function extractPhone(text) {
  const match = text.match(
    /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/,
  );

  return match?.[0] || "";
}

function looksLikeName(line) {
  if (!line || line.length > 60) {
    return false;
  }

  if (/@|https?:|www\.|linkedin|github|\d{3}[-.\s]\d{3}/i.test(line)) {
    return false;
  }

  const words = line.split(/\s+/);

  if (words.length < 2 || words.length > 4) {
    return false;
  }

  return words.every((word) => /^[A-Za-zÀ-ÖØ-öø-ÿ'-]+$/.test(word));
}

function extractName(lines) {
  const firstSection = lines.slice(0, 8);

  const nameLine = firstSection.find(looksLikeName);

  if (!nameLine) {
    return {
      firstName: "",
      lastName: "",
      fullName: "",
    };
  }

  const parts = nameLine.split(/\s+/);

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" ") || "",
    fullName: nameLine,
  };
}

function extractSkills(text) {
  const lowerText = text.toLowerCase();

  return COMMON_SKILLS.filter((skill) => {
    const escapedSkill = skill
      .toLowerCase()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = new RegExp(
      `(^|[^a-z0-9])${escapedSkill}([^a-z0-9]|$)`,
      "i",
    );

    return pattern.test(lowerText);
  });
}

function extractExplicitExperience(text) {
  const patterns = [
    /(\d{1,2})\+?\s+years?\s+of\s+(?:professional\s+)?experience/i,
    /(?:over|more than)\s+(\d{1,2})\s+years?\s+(?:of\s+)?experience/i,
    /experience\s*[:\-]\s*(\d{1,2})\+?\s+years?/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return Number(match[1]);
    }
  }

  return null;
}

function estimateExperienceFromYears(text) {
  const currentYear = new Date().getFullYear();

  const years = [...text.matchAll(/\b(19\d{2}|20\d{2})\b/g)]
    .map((match) => Number(match[1]))
    .filter((year) => year >= 1950 && year <= currentYear);

  if (years.length === 0) {
    return 0;
  }

  const earliestReasonableYear = Math.min(...years);

  const estimatedYears = currentYear - earliestReasonableYear;

  if (estimatedYears < 0 || estimatedYears > 50) {
    return 0;
  }

  return estimatedYears;
}

function extractYearsOfExperience(text) {
  const explicitYears = extractExplicitExperience(text);

  if (explicitYears !== null) {
    return explicitYears;
  }

  return estimateExperienceFromYears(text);
}

function extractJobTitle(lines) {
  const firstSection = lines.slice(0, 20);

  const titleLine = firstSection.find((line) => {
    const normalizedLine = line.toLowerCase();

    return (
      line.length <= 80 &&
      JOB_TITLE_WORDS.some((word) => normalizedLine.includes(word))
    );
  });

  return titleLine || "";
}

function calculateConfidence(candidateData) {
  const confidence = {
    name: candidateData.firstName && candidateData.lastName ? "high" : "low",

    email: candidateData.email ? "high" : "low",

    phone: candidateData.phone ? "high" : "low",

    jobTitle: candidateData.jobTitle ? "medium" : "low",

    yearsOfExperience: candidateData.yearsOfExperience > 0 ? "medium" : "low",

    skills: candidateData.skills.length > 0 ? "medium" : "low",
  };

  return confidence;
}

function parseResumeText(rawText) {
  const text = normalizeText(rawText);
  const lines = getLines(text);
  const name = extractName(lines);

  const candidateData = {
    firstName: name.firstName,
    lastName: name.lastName,
    email: extractEmail(text),
    phone: extractPhone(text),
    jobTitle: extractJobTitle(lines),
    yearsOfExperience: extractYearsOfExperience(text),
    skills: extractSkills(text),
  };

  return {
    candidateData,
    confidence: calculateConfidence(candidateData),
    rawText: text,
  };
}

module.exports = {
  parseResumeText,
};
