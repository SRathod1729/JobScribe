import { Router } from 'express';
import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import Application from '../models/Application.js';

const router = Router();
const allowedStatuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
const optionalStringFields = ['location', 'jobType', 'jobDescription', 'notes', 'url'];

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

function createMigrationKey(clientId, legacyId) {
  return createHash('sha256')
    .update(JSON.stringify([clientId, typeof legacyId, String(legacyId)]))
    .digest('hex');
}

function normalizeLegacyApplication(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { error: 'Record must be an object.' };
  }

  const originalId = record.id ?? record._id;
  if ((typeof originalId !== 'string' && typeof originalId !== 'number') ||
      String(originalId).trim() === '') {
    return { error: 'Record must include a valid original ID.' };
  }

  const company = typeof record.company === 'string' ? record.company.trim() : '';
  const titleValue = record.title ?? record.jobTitle;
  const jobTitle = typeof titleValue === 'string' ? titleValue.trim() : '';
  if (!company || !jobTitle) {
    return { originalId, error: 'Company and job title are required.' };
  }

  if (record.status !== undefined && !allowedStatuses.includes(record.status)) {
    return { originalId, error: 'Status is not supported.' };
  }

  const application = { company, jobTitle };
  for (const field of optionalStringFields) {
    if (record[field] === undefined) continue;
    if (typeof record[field] !== 'string') {
      return { originalId, error: `${field} must be a string.` };
    }
    application[field] = record[field];
  }

  if (record.status !== undefined) application.status = record.status;

  const appliedDate = record.date ?? record.appliedDate;
  if (appliedDate !== undefined) {
    const parsedDate = new Date(appliedDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return { originalId, error: 'Application date is invalid.' };
    }
    application.appliedDate = parsedDate;
  }

  return { originalId, application };
}

// Migrate local records with a stable per-record key. Upserts only insert new records.
router.post('/migrate', async (req, res, next) => {
  const { clientId, records } = req.body ?? {};

  if (typeof clientId !== 'string' || !clientId.trim() || clientId.trim().length > 128) {
    return res.status(400).json({ message: 'A stable clientId (up to 128 characters) is required.' });
  }
  if (!Array.isArray(records)) {
    return res.status(400).json({ message: 'records must be an array.' });
  }

  const stableClientId = clientId.trim();
  const results = [];

  for (const record of records) {
    const normalized = normalizeLegacyApplication(record);
    if (normalized.error) {
      results.push({
        originalId: normalized.originalId ?? record?.id ?? record?._id ?? null,
        mongoId: null,
        status: 'rejected',
        message: normalized.error,
      });
      continue;
    }

    const migrationKey = createMigrationKey(stableClientId, normalized.originalId);
    const insertDocument = {
      ...normalized.application,
      migrationKey,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    try {
      let application;
      let alreadyMigrated;

      try {
        const upsertResult = await Application.findOneAndUpdate(
          { migrationKey },
          { $setOnInsert: insertDocument },
          {
            upsert: true,
            new: true,
            includeResultMetadata: true,
            runValidators: true,
            setDefaultsOnInsert: true,
            timestamps: false,
          },
        );
        application = upsertResult.value;
        alreadyMigrated = upsertResult.lastErrorObject?.updatedExisting === true;
      } catch (error) {
        // A concurrent retry may win the unique-index race; read its inserted record.
        if (error.code !== 11000) throw error;
        alreadyMigrated = true;
        application = await Application.findOne({ migrationKey });
        if (!application) throw error;
      }

      if (!application) throw new Error('Migration upsert returned no application.');

      results.push({
        originalId: normalized.originalId,
        mongoId: String(application._id),
        status: alreadyMigrated ? 'already_migrated' : 'migrated',
      });
    } catch (error) {
      if (error.name === 'ValidationError' || error.name === 'CastError') {
        results.push({
          originalId: normalized.originalId,
          mongoId: null,
          status: 'rejected',
          message: 'Application validation failed.',
        });
        continue;
      }
      return next(error);
    }
  }

  const summary = results.reduce((counts, result) => {
    if (result.status === 'migrated') counts.migrated += 1;
    else if (result.status === 'already_migrated') counts.alreadyMigrated += 1;
    else if (result.status === 'rejected') counts.rejected += 1;
    return counts;
  }, {
    total: records.length,
    migrated: 0,
    alreadyMigrated: 0,
    rejected: 0,
  });
  const success = summary.rejected === 0;

  return res.status(success ? 200 : 422).json({ success, summary, results });
});

// Create an application.
router.post('/', async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const { company, jobTitle } = body;

    if (typeof company !== 'string' || !company.trim() ||
        typeof jobTitle !== 'string' || !jobTitle.trim()) {
      return res.status(400).json({
        message: 'Company and job title are required.',
      });
    }

    const application = await Application.create({
      company,
      jobTitle,
      location: body.location,
      jobType: body.jobType,
      status: body.status,
      appliedDate: body.appliedDate,
      jobDescription: body.jobDescription,
      notes: body.notes,
      url: body.url,
    });
    return res.status(201).json(application);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
});

// Return all applications, newest first.
router.get('/', async (_req, res, next) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    return res.json(applications);
  } catch (error) {
    return next(error);
  }
});

// Return one application by its MongoDB ID.
router.get('/:id', async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID.' });
  }

  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    return res.json(application);
  } catch (error) {
    return next(error);
  }
});

// Update an application and run the schema validators on changed fields.
router.put('/:id', async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID.' });
  }

  try {
    const allowedUpdateFields = [
      'company', 'jobTitle', 'location', 'jobType', 'status',
      'appliedDate', 'jobDescription', 'notes', 'url',
    ];
    const update = Object.fromEntries(
      allowedUpdateFields
        .filter((field) => Object.hasOwn(req.body ?? {}, field))
        .map((field) => [field, req.body[field]]),
    );
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true, context: 'query' },
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    return res.json(application);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
});

// Delete an application.
router.delete('/:id', async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID.' });
  }

  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    return res.json({ message: 'Application deleted successfully.' });
  } catch (error) {
    return next(error);
  }
});

export default router;
