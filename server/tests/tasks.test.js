import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

function createInMemoryTaskModel() {
  let records = [];

  const matches = (doc, filter) => {
    if (filter.status && doc.status !== filter.status) return false;
    if (filter.priority && doc.priority !== filter.priority) return false;
    if (filter.$or) {
      const hit = filter.$or.some((clause) => {
        const [field, regex] = Object.entries(clause)[0];
        return regex.test(doc[field] || '');
      });
      if (!hit) return false;
    }
    return true;
  };

  return {
    reset() {
      records = [];
    },
    find(filter = {}) {
      const filtered = records.filter((doc) => matches(doc, filter));
      return {
        sort() {
          return {
            async lean() {
              return [...filtered].sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              );
            },
          };
        },
      };
    },
    async countDocuments(filter = {}) {
      return records.filter((doc) => matches(doc, filter)).length;
    },
    findById(id) {
      return {
        async lean() {
          return records.find((doc) => String(doc._id) === String(id)) || null;
        },
      };
    },
    async create(payload) {
      const now = new Date().toISOString();
      const doc = {
        _id: new mongoose.Types.ObjectId().toString(),
        title: payload.title,
        description: payload.description ?? '',
        status: payload.status ?? 'todo',
        priority: payload.priority ?? 'medium',
        dueDate: payload.dueDate ?? null,
        createdAt: now,
        updatedAt: now,
      };
      records.push(doc);
      return doc;
    },
    findByIdAndUpdate(id, { $set }) {
      return {
        async lean() {
          const idx = records.findIndex((doc) => String(doc._id) === String(id));
          if (idx === -1) return null;
          records[idx] = {
            ...records[idx],
            ...$set,
            updatedAt: new Date().toISOString(),
          };
          return records[idx];
        },
      };
    },
    findByIdAndDelete(id) {
      return {
        async lean() {
          const idx = records.findIndex((doc) => String(doc._id) === String(id));
          if (idx === -1) return null;
          const [removed] = records.splice(idx, 1);
          return removed;
        },
      };
    },
  };
}

describe('MERN TaskFlow API', () => {
  const TaskModel = createInMemoryTaskModel();
  let dbState = 'connected';
  const app = createApp({
    TaskModel,
    dbStateProvider: () => dbState,
    enableLogging: false,
  });

  beforeEach(() => {
    TaskModel.reset();
    dbState = 'connected';
  });

  it('GET /api/health returns 200 when database is connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('GET /api/health returns 503 when database is disconnected', async () => {
    dbState = 'disconnected';
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 503);
    assert.equal(res.body.status, 'degraded');
  });

  it('supports full CRUD lifecycle and summary counts on /api/tasks', async () => {
    const createRes = await request(app).post('/api/tasks').send({
      title: 'Containerize Express API',
      description: 'Add multi-stage Dockerfile',
      priority: 'high',
      status: 'in-progress',
    });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.task.title, 'Containerize Express API');
    const taskId = createRes.body.task._id;

    const listRes = await request(app).get('/api/tasks');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.tasks.length, 1);
    assert.deepEqual(listRes.body.summary, {
      total: 1,
      todo: 0,
      inProgress: 1,
      done: 0,
    });

    const patchRes = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .send({ status: 'done' });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.task.status, 'done');

    const deleteRes = await request(app).delete(`/api/tasks/${taskId}`);
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.id, taskId);

    const afterDeleteRes = await request(app).get('/api/tasks');
    assert.equal(afterDeleteRes.body.tasks.length, 0);
  });

  it('validates task payloads and Mongo ObjectIds', async () => {
    const invalidCreate = await request(app).post('/api/tasks').send({ title: 'A' });
    assert.equal(invalidCreate.status, 400);

    const invalidId = await request(app).patch('/api/tasks/not-an-object-id').send({ status: 'done' });
    assert.equal(invalidId.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFound = await request(app).get(`/api/tasks/${missingId}`);
    assert.equal(notFound.status, 404);
  });
});
