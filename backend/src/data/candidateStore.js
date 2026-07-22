const candidates = [];

function getCandidates() {
  return candidates;
}

function getCandidateById(candidateId) {
  return candidates.find((candidate) => candidate.id === candidateId);
}

function addCandidate(candidate) {
  candidates.push(candidate);
  return candidate;
}

module.exports = {
  getCandidates,
  getCandidateById,
  addCandidate,
};
