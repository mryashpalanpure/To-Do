import { Router } from 'express';
import mongoose from 'mongoose';
import { Task, TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilter(query) {
  const filter = {};

  if (query.status && TASK_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.priority && TASK_PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }

  if (typeof query.search === 'string' && query.search.trim().length > 0) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  return filter;
}

function pickTaskPayload(body) {
  const payload = {};

  if (body.title !== undefined) {
    payload.title = typeof body.title === 'string' ? body.title.trim() : body.title;
  }
  if (body.description !== undefined) {
    payload.description =
      typeof body.description === 'string' ? body.description.trim() : body.description;
  }
  if (body.status !== undefined) {
    payload.status = body.status;
  }
  if (body.priority !== undefined) {
    payload.priority = body.priority;
  }
  if (body.dueDate !== undefined) {
    payload.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  }

  return payload;
}

function validateTaskPayload(payload, { isCreate = false } = {}) {
  if (isCreate && (!payload.title || typeof payload.title !== 'string' || payload.title.length < 2)) {
    return 'Task title is required and must be at least 2 characters';
  }

  if (payload.title !== undefined && (typeof payload.title !== 'string' || payload.title.length < 2)) {
    return 'Task title must be at least 2 characters';
  }

  if (payload.status !== undefined && !TASK_STATUSES.includes(payload.status)) {
    return `Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}`;
  }

  if (payload.priority !== undefined && !TASK_PRIORITIES.includes(payload.priority)) {
    return `Invalid priority. Allowed values: ${TASK_PRIORITIES.join(', ')}`;
  }

  if (payload.dueDate instanceof Date && Number.isNaN(payload.dueDate.getTime())) {
    return 'Invalid dueDate format';
  }

  return null;
}

/**
 * Create the tasks CRUD router.
 * @param {typeof Task} TaskModel
 */
export function createTasksRouter(TaskModel = Task) {
  const router = Router();

  // GET /api/tasks?status=&priority=&search=
  router.get('/', async (req, res, next) => {
    try {
      const filter = buildFilter(req.query);

      const [tasks, total, todo, inProgress, done] = await Promise.all([
        TaskModel.find(filter).sort({ createdAt: -1 }).lean(),
        TaskModel.countDocuments({}),
        TaskModel.countDocuments({ status: 'todo' }),
        TaskModel.countDocuments({ status: 'in-progress' }),
        TaskModel.countDocuments({ status: 'done' }),
      ]);

      res.json({
        tasks,
        summary: { total, todo, inProgress, done },
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/tasks/:id
  router.get('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid task ID format' });
      }

      const task = await TaskModel.findById(req.params.id).lean();
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      return res.json({ task });
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/tasks
  router.post('/', async (req, res, next) => {
    try {
      const payload = pickTaskPayload(req.body ?? {});
      const validationError = validateTaskPayload(payload, { isCreate: true });
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const created = await TaskModel.create(payload);
      return res.status(201).json({ task: created });
    } catch (err) {
      return next(err);
    }
  });

  // PATCH /api/tasks/:id
  router.patch('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid task ID format' });
      }

      const payload = pickTaskPayload(req.body ?? {});
      if (Object.keys(payload).length === 0) {
        return res.status(400).json({ error: 'No valid update fields provided' });
      }

      const validationError = validateTaskPayload(payload, { isCreate: false });
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const updated = await TaskModel.findByIdAndUpdate(
        req.params.id,
        { $set: payload },
        { new: true, runValidators: true }
      ).lean();

      if (!updated) {
        return res.status(404).json({ error: 'Task not found' });
      }

      return res.json({ task: updated });
    } catch (err) {
      return next(err);
    }
  });

  // DELETE /api/tasks/:id
  router.delete('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid task ID format' });
      }

      const deleted = await TaskModel.findByIdAndDelete(req.params.id).lean();
      if (!deleted) {
        return res.status(404).json({ error: 'Task not found' });
      }

      return res.json({ message: 'Task deleted', id: req.params.id });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
