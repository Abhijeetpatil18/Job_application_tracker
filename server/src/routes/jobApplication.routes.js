const express = require('express');
const {
  listJobApplications,
  getJobStats,
  getJobApplication,
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
} = require('../controllers/jobApplication.controller');

const router = express.Router();

// Mounted at /api/jobs in app.js.
//
// NOTE: /stats is registered BEFORE /:id so Express never treats "stats"
// as an application id.
router.get('/stats', getJobStats);
router.get('/', listJobApplications);
router.post('/', createJobApplication);
router.get('/:id', getJobApplication);
router.put('/:id', updateJobApplication);
router.delete('/:id', deleteJobApplication);

module.exports = router;
