const mongoose = require('mongoose');
const { JobApplication, STATUSES } = require('../models/jobApplication.model');

// Fields a client may set on create/update. Anything else is ignored (mass-assignment guard).
const ALLOWED_FIELDS = ['company', 'role', 'appliedDate', 'description', 'status'];

class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const pickAllowed = (body = {}) =>
  Object.fromEntries(
    ALLOWED_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]])
  );

// Mongoose validation/cast errors become a single 400 with all messages joined.
const toApiError = (err) => {
  if (err instanceof ApiError) return err;
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
    return new ApiError(400, message);
  }
  if (err.name === 'CastError') return new ApiError(400, `Invalid value for '${err.path}'`);
  return err;
};

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid application id');
};

const notFound = () => new ApiError(404, 'Job application not found');

// GET /api/jobs — list with optional ?status= and ?q= (searches company + role)
const listJobApplications = async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const filter = {};

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        throw new ApiError(400, `Status must be one of: ${STATUSES.join(', ')}`);
      }
      filter.status = status;
    }
    if (q !== undefined && q !== '') {
      const search = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ company: search }, { role: search }];
    }

    const applications = await JobApplication.find(filter).sort({ appliedDate: -1 });
    res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (err) {
    next(toApiError(err));
  }
};

// GET /api/jobs/stats — total + per-status counts for the dashboard
const getJobStats = async (req, res, next) => {
  try {
    const grouped = await JobApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = { total: 0, Applied: 0, Interview: 0, Selected: 0, Rejected: 0 };
    for (const row of grouped) {
      stats[row._id] = row.count;
      stats.total += row.count;
    }
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(toApiError(err));
  }
};

// GET /api/jobs/:id
const getJobApplication = async (req, res, next) => {
  try {
    assertValidId(req.params.id);
    const application = await JobApplication.findById(req.params.id);
    if (!application) throw notFound();
    res.status(200).json({ success: true, data: application });
  } catch (err) {
    next(toApiError(err));
  }
};

// POST /api/jobs
const createJobApplication = async (req, res, next) => {
  try {
    const application = await JobApplication.create(pickAllowed(req.body));
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    next(toApiError(err));
  }
};

// PUT /api/jobs/:id — runValidators so partial updates cannot set an invalid status etc.
const updateJobApplication = async (req, res, next) => {
  try {
    assertValidId(req.params.id);
    const application = await JobApplication.findByIdAndUpdate(
      req.params.id,
      pickAllowed(req.body),
      { new: true, runValidators: true }
    );
    if (!application) throw notFound();
    res.status(200).json({ success: true, data: application });
  } catch (err) {
    next(toApiError(err));
  }
};

// DELETE /api/jobs/:id
const deleteJobApplication = async (req, res, next) => {
  try {
    assertValidId(req.params.id);
    const application = await JobApplication.findByIdAndDelete(req.params.id);
    if (!application) throw notFound();
    res.status(200).json({ success: true, message: 'Job application deleted', data: application });
  } catch (err) {
    next(toApiError(err));
  }
};

module.exports = {
  listJobApplications,
  getJobStats,
  getJobApplication,
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
};
