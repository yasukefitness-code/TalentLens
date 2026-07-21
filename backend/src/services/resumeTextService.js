const mammoth = require("mammoth");

async function extractPdfText(buffer) {
  const { extractText, getDocumentProxy } = await import("unpdf");

  const pdf = await getDocumentProxy(new Uint8Array(buffer));

  const result = await extractText(pdf, {
    mergePages: true,
  });

  return result.text || "";
}

async function extractDocxText(buffer) {
  const result = await mammoth.extractRawText({
    buffer,
  });

  return result.value || "";
}

async function extractResumeText(file) {
  if (!file) {
    throw new Error("A résumé file is required.");
  }

  switch (file.mimetype) {
    case "application/pdf":
      return extractPdfText(file.buffer);

    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return extractDocxText(file.buffer);

    default:
      throw new Error("Only PDF and DOCX résumés can be analyzed.");
  }
}

module.exports = {
  extractResumeText,
};
