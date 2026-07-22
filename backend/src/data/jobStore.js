const jobs = [];

function getJobs() {
  return jobs;
}

function getJobById(jobId) {
  return jobs.find((job) => job.id === jobId);
}

function addJob(job) {
  jobs.push(job);
  return job;
}

module.exports = {
  getJobs,
  getJobById,
  addJob,
};
