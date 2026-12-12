import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';

const router = Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create an application.
router.post('/', async (req, res, next) => {
  try {
    const { company, jobTitle } = req.body;

    if (typeof company !== 'string' || !company.trim() ||
        typeof jobTitle !== 'string' || !jobTitle.trim()) {
      return res.status(400).json({
        message: 'Company and job title are required.',
      });
    }

    const application = await Application.create(req.body);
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
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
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
