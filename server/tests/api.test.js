import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Project } from '../src/models/Project.js';
import { Issue } from '../src/models/Issue.js';
import { Comment } from '../src/models/Comment.js';
import { Counter } from '../src/models/Counter.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/bugflow_test';

let server;
let baseUrl;
let token;
let userId;
let projectId;
let issueId;
let issueKey;
let commentId;

async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    ...options.headers,
  };
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  process.env.NODE_ENV = 'test';
  await connectDB(TEST_MONGO_URI);
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Issue.deleteMany({}),
    Comment.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  const app = createApp();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
});

test('GET /api/health returns ok status', async () => {
  const { status, data } = await api('/health');
  assert.equal(status, 200);
  assert.equal(data.success, true);
  assert.equal(data.status, 'ok');
});

test('Protected routes reject unauthenticated requests', async () => {
  const { status, data } = await api('/issues');
  assert.equal(status, 401);
  assert.equal(data.success, false);
  assert.equal(data.error.code, 'UNAUTHORIZED');
});

test('POST /api/auth/register creates user and rejects duplicate email', async () => {
  const res = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Test Developer',
      email: 'testdev@bugflow.dev',
      password: 'Password123!',
      jobTitle: 'QA Engineer',
    },
  });
  assert.equal(res.status, 201);
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.token);
  assert.equal(res.data.data.user.password, undefined);
  token = res.data.data.token;
  userId = res.data.data.user._id;

  const dup = await api('/auth/register', {
    method: 'POST',
    body: {
      name: 'Duplicate',
      email: 'testdev@bugflow.dev',
      password: 'Password123!',
    },
  });
  assert.equal(dup.status, 409);
  assert.equal(dup.data.error.code, 'EMAIL_TAKEN');
});

test('POST /api/auth/login validates credentials', async () => {
  const bad = await api('/auth/login', {
    method: 'POST',
    body: { email: 'testdev@bugflow.dev', password: 'wrong-password' },
  });
  assert.equal(bad.status, 401);

  const ok = await api('/auth/login', {
    method: 'POST',
    body: { email: 'testdev@bugflow.dev', password: 'Password123!' },
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.data.token);
});

test('Project CRUD validates key and creates project', async () => {
  const invalid = await api('/projects', {
    method: 'POST',
    token,
    body: { name: 'Bad', key: '1invalid' },
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.data.error.code, 'VALIDATION_ERROR');

  const created = await api('/projects', {
    method: 'POST',
    token,
    body: { name: 'Payments', key: 'pay', description: 'Billing API', color: '#4F46E5' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.data.key, 'PAY');
  projectId = created.data.data._id;
});

test('Issue CRUD generates sequential keys, filters, and tracks activity', async () => {
  const created = await api('/issues', {
    method: 'POST',
    token,
    body: {
      project: projectId,
      title: 'Checkout webhook fails on retry',
      description: '500 returned when event ID repeats.',
      type: 'bug',
      priority: 'critical',
      labels: ['payments', 'Payments', 'webhook'],
      assignee: userId,
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.data.key, 'PAY-1');
  assert.deepEqual(created.data.data.labels, ['payments', 'webhook']);
  issueId = created.data.data._id;
  issueKey = created.data.data.key;

  const list = await api('/issues?priority=critical&search=webhook', { token });
  assert.equal(list.status, 200);
  assert.equal(list.data.data.length, 1);
  assert.equal(list.data.pagination.total, 1);

  const updated = await api(`/issues/${issueId}`, {
    method: 'PATCH',
    token,
    body: { status: 'resolved', priority: 'high' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.data.status, 'resolved');
  assert.ok(updated.data.data.resolvedAt);
  assert.equal(updated.data.data.activity.length, 3);
});

test('Invalid issue ID on PATCH returns clean 400 and unknown key on GET returns 404', async () => {
  const getRes = await api('/issues/not-a-valid-id', { token });
  assert.equal(getRes.status, 404);
  assert.equal(getRes.data.success, false);

  const patchRes = await api('/issues/not-a-valid-id', {
    method: 'PATCH',
    token,
    body: { status: 'closed' },
  });
  assert.equal(patchRes.status, 400);
  assert.equal(patchRes.data.error.code, 'INVALID_ID');
});

test('Comment CRUD works and updates issue activity', async () => {
  const added = await api(`/issues/${issueId}/comments`, {
    method: 'POST',
    token,
    body: { body: 'Adding idempotency key check.' },
  });
  assert.equal(added.status, 201);
  commentId = added.data.data._id;

  const edited = await api(`/comments/${commentId}`, {
    method: 'PATCH',
    token,
    body: { body: 'Added idempotency key check and unit tests.' },
  });
  assert.equal(edited.status, 200);
  assert.equal(edited.data.data.edited, true);

  const detail = await api(`/issues/${issueKey}`, { token });
  assert.equal(detail.status, 200);
  assert.equal(detail.data.data.comments.length, 1);

  const del = await api(`/comments/${commentId}`, { method: 'DELETE', token });
  assert.equal(del.status, 200);
});

test('Dashboard returns aggregated stats', async () => {
  const res = await api('/dashboard', { token });
  assert.equal(res.status, 200);
  assert.equal(res.data.data.summary.totalIssues, 1);
  assert.equal(res.data.data.summary.totalProjects, 1);
  assert.equal(res.data.data.byStatus.resolved, 1);
});

test('DELETE /api/projects/:id cascades issues and comments', async () => {
  const res = await api(`/projects/${projectId}`, { method: 'DELETE', token });
  assert.equal(res.status, 200);
  assert.equal(res.data.data.deletedIssues, 1);

  const remaining = await api('/issues', { token });
  assert.equal(remaining.data.data.length, 0);
});
