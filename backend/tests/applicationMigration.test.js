import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import test from 'node:test';
import Application from '../models/Application.js';
import applicationRoutes from '../routes/applicationRoutes.js';

function queryResult(value) {
  return {
    select: async () => value,
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
}

test('migration retries are idempotent and normal CRUD keeps url/status while protecting migrationKey', async () => {
  assert.deepEqual(Application.schema.path('status').enumValues, ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']);
  assert.equal(Application.schema.path('url').defaultValue, '');
  assert.equal(Application.schema.path('migrationKey').options.unique, true);
  assert.equal(Application.schema.path('migrationKey').options.sparse, true);

  const records = new Map();
  let nextId = 1;
  const originalMethods = {
    findOne: Application.findOne,
    findOneAndUpdate: Application.findOneAndUpdate,
    create: Application.create,
    find: Application.find,
    findById: Application.findById,
    findByIdAndUpdate: Application.findByIdAndUpdate,
    findByIdAndDelete: Application.findByIdAndDelete,
  };

  Application.findOne = ({ migrationKey }) => queryResult(
    [...records.values()].find((record) => record.migrationKey === migrationKey) ?? null,
  );
  Application.findOneAndUpdate = async ({ migrationKey }, update) => {
    const existing = [...records.values()].find((record) => record.migrationKey === migrationKey);
    if (existing) return existing;

    const document = {
      _id: `migration-${nextId++}`,
      ...update.$setOnInsert,
      status: update.$setOnInsert.status ?? 'Applied',
      url: update.$setOnInsert.url ?? '',
    };
    records.set(String(document._id), document);
    return document;
  };
  const crudId = '507f1f77bcf86cd799439011';
  Application.create = async (fields) => {
    const document = { _id: crudId, ...fields, status: fields.status ?? 'Applied', url: fields.url ?? '' };
    records.set(String(document._id), document);
    return document;
  };
  Application.find = () => ({ sort: async () => [...records.values()] });
  Application.findById = async (id) => records.get(String(id)) ?? null;
  Application.findByIdAndUpdate = async (id, update) => {
    const existing = records.get(String(id));
    if (!existing) return null;
    const updated = { ...existing, ...update };
    records.set(String(id), updated);
    return updated;
  };
  Application.findByIdAndDelete = async (id) => {
    const existing = records.get(String(id)) ?? null;
    records.delete(String(id));
    return existing;
  };

  const app = express();
  app.use(express.json());
  app.use('/api/applications', applicationRoutes);
  app.use((error, _request, response, _next) => response.status(500).json({ error: error.message }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/applications`;
  const request = (path, options = {}) => fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...options.headers },
  });

  try {
    const migrationPayload = {
      clientId: 'test-client-1',
      records: [
        { id: 101, company: 'Example One', title: 'Developer', status: 'Saved', url: 'https://example.com/one', location: 'Remote' },
        { id: 202, company: 'Example Two', title: 'Engineer', status: 'Applied', url: 'https://example.com/two' },
      ],
    };

    const firstResponse = await request('/migrate', {
      method: 'POST',
      body: JSON.stringify(migrationPayload),
    });
    assert.equal(firstResponse.status, 200);
    const firstResult = await firstResponse.json();
    assert.equal(firstResult.results.length, 2);
    assert.deepEqual(firstResult.results.map((item) => item.originalId), [101, 202]);
    assert.equal(firstResult.results[0].status, 'migrated');
    assert.equal(firstResult.results[0].mongoId, 'migration-1');
    assert.equal(firstResult.results[1].mongoId, 'migration-2');
    assert.equal(records.size, 2);

    const migratedSaved = records.get('migration-1');
    assert.equal(migratedSaved.jobTitle, 'Developer');
    assert.equal(migratedSaved.status, 'Saved');
    assert.equal(migratedSaved.url, 'https://example.com/one');

    const retryResponse = await request('/migrate', {
      method: 'POST',
      body: JSON.stringify({
        ...migrationPayload,
        records: migrationPayload.records.map((record) => ({ ...record, company: 'Changed on retry' })),
      }),
    });
    assert.equal(retryResponse.status, 200);
    const retryResult = await retryResponse.json();
    assert.deepEqual(retryResult.results.map((item) => item.status), ['already_migrated', 'already_migrated']);
    assert.deepEqual(retryResult.results.map((item) => item.mongoId), ['migration-1', 'migration-2']);
    assert.equal(records.size, 2, 'retry must not create duplicate documents');
    assert.equal(records.get('migration-1').company, 'Example One', 'retry must not overwrite migrated data');

    const createResponse = await request('/', {
      method: 'POST',
      body: JSON.stringify({ company: 'CRUD Co', jobTitle: 'Developer', status: 'Saved', url: 'https://example.com' }),
    });
    assert.equal(createResponse.status, 201);
    assert.equal(records.get(crudId).status, 'Saved');
    assert.equal(records.get(crudId).url, 'https://example.com');

    const listResponse = await request('/');
    assert.equal(listResponse.status, 200);
    assert.equal((await listResponse.json()).length, 3);
    assert.equal((await request(`/${crudId}`)).status, 200);

    const updateResponse = await request(`/${crudId}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: 'Saved',
        url: 'https://example.com/updated',
        migrationKey: 'attacker-controlled-value',
      }),
    });
    assert.equal(updateResponse.status, 200);
    assert.equal(records.get(crudId).url, 'https://example.com/updated');
    assert.equal(records.get(crudId).migrationKey, undefined);

    const deleteResponse = await request(`/${crudId}`, { method: 'DELETE' });
    assert.equal(deleteResponse.status, 200);
    assert.equal(records.has(crudId), false);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    Object.assign(Application, originalMethods);
  }
});
