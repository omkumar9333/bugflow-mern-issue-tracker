import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { Issue } from '../models/Issue.js';
import { Comment } from '../models/Comment.js';
import { Counter } from '../models/Counter.js';

const DEMO_PASSWORD = 'Password123!';

function daysFromNow(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
}

async function seed() {
  await connectDB(env.mongoUri);
  console.log('[SEED] Connected to MongoDB.');

  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Issue.deleteMany({}),
    Comment.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  const users = await User.create([
    {
      name: 'Alex Morgan',
      email: 'alex@bugflow.dev',
      password: DEMO_PASSWORD,
      role: 'admin',
      jobTitle: 'Engineering Lead',
      avatarColor: '#4F46E5',
    },
    {
      name: 'Priya Nair',
      email: 'priya@bugflow.dev',
      password: DEMO_PASSWORD,
      role: 'member',
      jobTitle: 'Frontend Developer',
      avatarColor: '#0EA5E9',
    },
    {
      name: 'Sam Rivera',
      email: 'sam@bugflow.dev',
      password: DEMO_PASSWORD,
      role: 'member',
      jobTitle: 'Backend Engineer',
      avatarColor: '#10B981',
    },
    {
      name: 'Maya Patel',
      email: 'maya@bugflow.dev',
      password: DEMO_PASSWORD,
      role: 'member',
      jobTitle: 'QA Engineer',
      avatarColor: '#F59E0B',
    },
  ]);

  const [alex, priya, sam, maya] = users;

  const projects = await Project.create([
    {
      name: 'Web Dashboard',
      key: 'WEB',
      description: 'Customer-facing React web application, analytics views, and responsive UI components.',
      color: '#4F46E5',
      owner: alex._id,
    },
    {
      name: 'Core API Service',
      key: 'API',
      description: 'Node.js & Express REST API, MongoDB queries, authentication, and background jobs.',
      color: '#0EA5E9',
      owner: sam._id,
    },
    {
      name: 'Mobile Companion',
      key: 'MOB',
      description: 'Mobile web experience, push notifications, and offline caching support.',
      color: '#10B981',
      owner: priya._id,
    },
  ]);

  const [web, api, mob] = projects;

  const issueDefs = [
    {
      key: 'WEB-1',
      project: web._id,
      title: 'Dashboard filter resets when switching pagination pages',
      description:
        'When a user filters issues by priority and navigates to page 2, the active priority dropdown resets visually even though the API query still applies the filter.',
      reproSteps:
        '1. Open Issues list.\n2. Filter by Priority = High.\n3. Click Next Page.\n4. Observe dropdown shows All Priorities.',
      type: 'bug',
      status: 'in_progress',
      priority: 'high',
      labels: ['frontend', 'filters', 'regression'],
      reporter: maya._id,
      assignee: priya._id,
      dueDate: daysFromNow(3),
      activity: [
        { actor: maya._id, action: 'created issue WEB-1', createdAt: daysFromNow(-6) },
        { actor: alex._id, action: 'changed assignee', field: 'assignee', fromValue: 'Unassigned', toValue: 'Priya Nair', createdAt: daysFromNow(-5) },
        { actor: priya._id, action: 'changed status', field: 'status', fromValue: 'open', toValue: 'in_progress', createdAt: daysFromNow(-2) },
      ],
    },
    {
      key: 'WEB-2',
      project: web._id,
      title: 'Add keyboard shortcut (C) to open New Issue modal',
      description:
        'Allow power users to quickly log bugs from any page by pressing C when no text input is focused.',
      type: 'feature',
      status: 'open',
      priority: 'low',
      labels: ['ux', 'accessibility'],
      reporter: alex._id,
      assignee: priya._id,
      dueDate: daysFromNow(14),
      activity: [{ actor: alex._id, action: 'created issue WEB-2', createdAt: daysFromNow(-4) }],
    },
    {
      key: 'WEB-3',
      project: web._id,
      title: 'Kanban card title overflows container on narrow screens',
      description:
        'Long issue titles without spaces break out of the column width on 375px mobile viewports.',
      reproSteps: '1. Resize viewport to 375px.\n2. Open Kanban Board.\n3. Observe card with long hyphenated title.',
      type: 'bug',
      status: 'in_review',
      priority: 'medium',
      labels: ['css', 'mobile', 'board'],
      reporter: maya._id,
      assignee: priya._id,
      dueDate: daysFromNow(2),
      activity: [
        { actor: maya._id, action: 'created issue WEB-3', createdAt: daysFromNow(-5) },
        { actor: priya._id, action: 'changed status', field: 'status', fromValue: 'open', toValue: 'in_review', createdAt: daysFromNow(-1) },
      ],
    },
    {
      key: 'WEB-4',
      project: web._id,
      title: 'Improve empty state illustration on search with zero matches',
      description: 'Show a helpful "Clear filters" action button when search or filter criteria return 0 issues.',
      type: 'improvement',
      status: 'resolved',
      priority: 'low',
      labels: ['ux', 'polish'],
      reporter: priya._id,
      assignee: priya._id,
      resolvedAt: daysFromNow(-2),
      activity: [
        { actor: priya._id, action: 'created issue WEB-4', createdAt: daysFromNow(-9) },
        { actor: priya._id, action: 'changed status', field: 'status', fromValue: 'in_review', toValue: 'resolved', createdAt: daysFromNow(-2) },
      ],
    },
    {
      key: 'API-1',
      project: api._id,
      title: 'Expired JWT returns 500 instead of 401 Unauthorized',
      description:
        'Middleware currently lets TokenExpiredError bubble to the generic error handler without setting status code 401, confusing frontend auto-logout.',
      reproSteps:
        '1. Send GET /api/auth/me with an expired JWT token.\n2. Response status should be 401 with code TOKEN_EXPIRED.',
      type: 'bug',
      status: 'open',
      priority: 'critical',
      labels: ['auth', 'security', 'backend'],
      reporter: maya._id,
      assignee: sam._id,
      dueDate: daysFromNow(1),
      activity: [
        { actor: maya._id, action: 'created issue API-1', createdAt: daysFromNow(-3) },
        { actor: alex._id, action: 'changed priority', field: 'priority', fromValue: 'high', toValue: 'critical', createdAt: daysFromNow(-2) },
      ],
    },
    {
      key: 'API-2',
      project: api._id,
      title: 'Add compound MongoDB index for status + priority + updatedAt queries',
      description:
        'Dashboard and issue list queries slow down as ticket count grows. Adding a compound index keeps p95 latency under 50ms.',
      type: 'task',
      status: 'in_progress',
      priority: 'high',
      labels: ['mongodb', 'performance'],
      reporter: sam._id,
      assignee: sam._id,
      dueDate: daysFromNow(5),
      activity: [
        { actor: sam._id, action: 'created issue API-2', createdAt: daysFromNow(-7) },
        { actor: sam._id, action: 'changed status', field: 'status', fromValue: 'open', toValue: 'in_progress', createdAt: daysFromNow(-3) },
      ],
    },
    {
      key: 'API-3',
      project: api._id,
      title: 'Prevent duplicate project keys ignoring case sensitivity',
      description:
        'Creating project "web" when "WEB" exists should return a clean 409 Conflict instead of a raw Mongoose error.',
      type: 'bug',
      status: 'resolved',
      priority: 'medium',
      labels: ['validation', 'projects'],
      reporter: alex._id,
      assignee: sam._id,
      resolvedAt: daysFromNow(-1),
      activity: [
        { actor: alex._id, action: 'created issue API-3', createdAt: daysFromNow(-8) },
        { actor: sam._id, action: 'changed status', field: 'status', fromValue: 'open', toValue: 'resolved', createdAt: daysFromNow(-1) },
      ],
    },
    {
      key: 'API-4',
      project: api._id,
      title: 'Rate limit login endpoint to deter brute-force attempts',
      description:
        'Configure express-rate-limit on /api/auth/login and /api/auth/register with clear JSON error responses.',
      type: 'improvement',
      status: 'closed',
      priority: 'high',
      labels: ['security', 'auth'],
      reporter: alex._id,
      assignee: sam._id,
      resolvedAt: daysFromNow(-4),
      activity: [
        { actor: alex._id, action: 'created issue API-4', createdAt: daysFromNow(-12) },
        { actor: maya._id, action: 'changed status', field: 'status', fromValue: 'resolved', toValue: 'closed', createdAt: daysFromNow(-4) },
      ],
    },
    {
      key: 'API-5',
      project: api._id,
      title: 'Cascade delete comments when deleting an issue or project',
      description:
        'Orphaned Comment documents remain in MongoDB after an issue is removed. Clean them up inside the delete controller.',
      type: 'bug',
      status: 'in_review',
      priority: 'medium',
      labels: ['mongodb', 'data-integrity'],
      reporter: sam._id,
      assignee: alex._id,
      dueDate: daysFromNow(4),
      activity: [
        { actor: sam._id, action: 'created issue API-5', createdAt: daysFromNow(-4) },
        { actor: alex._id, action: 'changed status', field: 'status', fromValue: 'in_progress', toValue: 'in_review', createdAt: daysFromNow(-1) },
      ],
    },
    {
      key: 'MOB-1',
      project: mob._id,
      title: 'Crash when submitting comment with emoji-only payload on iOS Safari',
      description:
        'Older input sanitization stripped surrogate pairs leaving an empty string after trim and triggering unhandled client error.',
      reproSteps: '1. Open any issue on iOS Safari.\n2. Type "👍" in comment box.\n3. Tap Post Comment.',
      type: 'bug',
      status: 'open',
      priority: 'critical',
      labels: ['mobile', 'safari', 'comments'],
      reporter: maya._id,
      assignee: null,
      dueDate: daysFromNow(2),
      activity: [{ actor: maya._id, action: 'created issue MOB-1', createdAt: daysFromNow(-2) }],
    },
    {
      key: 'MOB-2',
      project: mob._id,
      title: 'Persist sidebar collapsed preference in localStorage',
      description: 'Users on smaller laptops have to collapse the sidebar on every page reload.',
      type: 'improvement',
      status: 'open',
      priority: 'low',
      labels: ['ux', 'storage'],
      reporter: priya._id,
      assignee: alex._id,
      dueDate: daysFromNow(10),
      activity: [{ actor: priya._id, action: 'created issue MOB-2', createdAt: daysFromNow(-3) }],
    },
    {
      key: 'MOB-3',
      project: mob._id,
      title: 'Write smoke tests for mobile issue creation flow',
      description: 'Verify creating, filtering, updating status, and commenting on issues from 390px viewport.',
      type: 'task',
      status: 'resolved',
      priority: 'medium',
      labels: ['testing', 'qa'],
      reporter: maya._id,
      assignee: maya._id,
      resolvedAt: daysFromNow(-3),
      activity: [
        { actor: maya._id, action: 'created issue MOB-3', createdAt: daysFromNow(-6) },
        { actor: maya._id, action: 'changed status', field: 'status', fromValue: 'in_progress', toValue: 'resolved', createdAt: daysFromNow(-3) },
      ],
    },
  ];

  const createdIssues = [];
  for (const def of issueDefs) {
    const issue = await Issue.create(def);
    createdIssues.push(issue);
  }

  await Counter.create([
    { _id: 'issue:WEB', seq: 4 },
    { _id: 'issue:API', seq: 5 },
    { _id: 'issue:MOB', seq: 3 },
  ]);

  const byKey = new Map(createdIssues.map((i) => [i.key, i]));

  await Comment.create([
    {
      issue: byKey.get('WEB-1')._id,
      author: priya._id,
      body: 'Reproduced locally! The URL query string updates correctly, so I will derive filter dropdown values directly from searchParams.',
    },
    {
      issue: byKey.get('WEB-1')._id,
      author: maya._id,
      body: 'Awesome — let me know once the PR is up and I will verify across status, priority, and assignee filters.',
    },
    {
      issue: byKey.get('API-1')._id,
      author: sam._id,
      body: 'Root cause identified: requireAuth needs an explicit catch branch for err.name === "TokenExpiredError". Preparing fix with unit test.',
    },
    {
      issue: byKey.get('API-1')._id,
      author: alex._id,
      body: 'Please also verify malformed tokens return INVALID_TOKEN with status 401 so the client clears stale localStorage.',
    },
    {
      issue: byKey.get('WEB-3')._id,
      author: priya._id,
      body: 'Added overflow-wrap: anywhere and min-width: 0 on the flex card container. Ready for review.',
    },
    {
      issue: byKey.get('MOB-1')._id,
      author: alex._id,
      body: 'Unassigned for now — needs quick triage after API-1 ships.',
    },
  ]);

  console.log(
    `[SEED] Done! Created ${users.length} users, ${projects.length} projects, ${createdIssues.length} issues, and 6 comments.`
  );
  console.log(`[SEED] Demo login: alex@bugflow.dev / ${DEMO_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error('[SEED] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });

