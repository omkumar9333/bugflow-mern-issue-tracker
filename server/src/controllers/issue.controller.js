import { Issue, ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from '../models/Issue.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { Comment } from '../models/Comment.js';
import { getNextIssueNumber } from '../models/Counter.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex, isValidObjectId } from '../utils/query.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  updated: { updatedAt: -1 },
  priority: { priorityRank: -1, updatedAt: -1 },
  dueDate: { dueDate: 1, priorityRank: -1 },
};

const POPULATE_FIELDS = [
  { path: 'project', select: 'name key color' },
  { path: 'reporter', select: 'name email avatarColor jobTitle' },
  { path: 'assignee', select: 'name email avatarColor jobTitle' },
];

export const listIssues = asyncHandler(async (req, res) => {
  const { search, project, status, priority, type, assignee, label, sort, page, limit } = req.query;

  const filter = {};

  if (project) filter.project = project;

  if (status) {
    const valid = status.split(',').filter((s) => ISSUE_STATUSES.includes(s));
    if (valid.length > 0) filter.status = { $in: valid };
  }

  if (priority) {
    const valid = priority.split(',').filter((p) => ISSUE_PRIORITIES.includes(p));
    if (valid.length > 0) filter.priority = { $in: valid };
  }

  if (type) {
    const valid = type.split(',').filter((t) => ISSUE_TYPES.includes(t));
    if (valid.length > 0) filter.type = { $in: valid };
  }

  if (assignee === 'unassigned') {
    filter.assignee = null;
  } else if (assignee === 'me') {
    filter.assignee = req.user._id;
  } else if (assignee && isValidObjectId(assignee)) {
    filter.assignee = assignee;
  }

  if (label) {
    filter.labels = label.toLowerCase();
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { key: rx }, { labels: rx }];
  }

  const sortOrder = SORT_MAP[sort] || SORT_MAP.updated;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Issue.find(filter)
      .select('-activity')
      .populate(POPULATE_FIELDS)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit)
      .lean(),
    Issue.countDocuments(filter),
  ]);

  const issueIds = items.map((i) => i._id);
  const commentCounts =
    issueIds.length > 0
      ? await Comment.aggregate([
          { $match: { issue: { $in: issueIds } } },
          { $group: { _id: '$issue', count: { $sum: 1 } } },
        ])
      : [];
  const commentMap = new Map(commentCounts.map((c) => [String(c._id), c.count]));

  const data = items.map((item) => ({
    ...item,
    commentCount: commentMap.get(String(item._id)) || 0,
  }));

  res.json({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getIssue = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const query = isValidObjectId(id) ? { _id: id } : { key: id.toUpperCase() };
  const issue = await Issue.findOne(query)
    .populate(POPULATE_FIELDS)
    .populate('activity.actor', 'name email avatarColor');

  if (!issue) {
    throw new AppError('Issue not found.', 404, 'NOT_FOUND');
  }

  const comments = await Comment.find({ issue: issue._id })
    .populate('author', 'name email avatarColor jobTitle')
    .sort({ createdAt: 1 });

  res.json({
    success: true,
    data: {
      ...issue.toJSON(),
      comments,
    },
  });
});

export const createIssue = asyncHandler(async (req, res) => {
  const { project: projectId, title, description, reproSteps, type, status, priority, labels, assignee, dueDate } =
    req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Selected project does not exist.', 404, 'PROJECT_NOT_FOUND');
  }

  if (assignee) {
    const userExists = await User.exists({ _id: assignee });
    if (!userExists) {
      throw new AppError('Assigned user does not exist.', 404, 'USER_NOT_FOUND');
    }
  }

  const seq = await getNextIssueNumber(project.key);
  const key = `${project.key}-${seq}`;

  const issue = await Issue.create({
    key,
    project: project._id,
    title,
    description,
    reproSteps,
    type,
    status,
    priority,
    labels,
    reporter: req.user._id,
    assignee: assignee || null,
    dueDate: dueDate || null,
    activity: [
      {
        actor: req.user._id,
        action: `created issue ${key}`,
      },
    ],
  });

  await issue.populate(POPULATE_FIELDS);
  await issue.populate('activity.actor', 'name email avatarColor');

  res.status(201).json({
    success: true,
    data: {
      ...issue.toJSON(),
      commentCount: 0,
    },
  });
});

export const updateIssue = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid issue ID.', 400, 'INVALID_ID');
  }

  const issue = await Issue.findById(id);
  if (!issue) {
    throw new AppError('Issue not found.', 404, 'NOT_FOUND');
  }

  const updates = req.body;
  const activityEntries = [];

  if (updates.status !== undefined && updates.status !== issue.status) {
    activityEntries.push({
      actor: req.user._id,
      action: 'changed status',
      field: 'status',
      fromValue: issue.status,
      toValue: updates.status,
    });
    issue.status = updates.status;
  }

  if (updates.priority !== undefined && updates.priority !== issue.priority) {
    activityEntries.push({
      actor: req.user._id,
      action: 'changed priority',
      field: 'priority',
      fromValue: issue.priority,
      toValue: updates.priority,
    });
    issue.priority = updates.priority;
  }

  if (updates.type !== undefined && updates.type !== issue.type) {
    activityEntries.push({
      actor: req.user._id,
      action: 'changed type',
      field: 'type',
      fromValue: issue.type,
      toValue: updates.type,
    });
    issue.type = updates.type;
  }

  if (updates.assignee !== undefined) {
    const oldId = issue.assignee ? String(issue.assignee) : null;
    const newId = updates.assignee ? String(updates.assignee) : null;
    if (oldId !== newId) {
      let newName = 'Unassigned';
      if (newId) {
        const assigneeUser = await User.findById(newId).select('name');
        if (!assigneeUser) {
          throw new AppError('Assigned user does not exist.', 404, 'USER_NOT_FOUND');
        }
        newName = assigneeUser.name;
      }
      let oldName = 'Unassigned';
      if (oldId) {
        const oldUser = await User.findById(oldId).select('name');
        oldName = oldUser?.name || 'Unknown';
      }
      activityEntries.push({
        actor: req.user._id,
        action: 'changed assignee',
        field: 'assignee',
        fromValue: oldName,
        toValue: newName,
      });
      issue.assignee = newId;
    }
  }

  if (updates.title !== undefined && updates.title !== issue.title) {
    activityEntries.push({
      actor: req.user._id,
      action: 'updated title',
      field: 'title',
      fromValue: issue.title,
      toValue: updates.title,
    });
    issue.title = updates.title;
  }

  if (updates.description !== undefined) issue.description = updates.description;
  if (updates.reproSteps !== undefined) issue.reproSteps = updates.reproSteps;
  if (updates.labels !== undefined) issue.labels = updates.labels;
  if (updates.dueDate !== undefined) issue.dueDate = updates.dueDate;

  if (activityEntries.length > 0) {
    issue.activity.push(...activityEntries);
  }

  await issue.save();
  await issue.populate(POPULATE_FIELDS);
  await issue.populate('activity.actor', 'name email avatarColor');

  const commentCount = await Comment.countDocuments({ issue: issue._id });

  res.json({
    success: true,
    data: {
      ...issue.toJSON(),
      commentCount,
    },
  });
});

export const deleteIssue = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid issue ID.', 400, 'INVALID_ID');
  }

  const issue = await Issue.findById(id);
  if (!issue) {
    throw new AppError('Issue not found.', 404, 'NOT_FOUND');
  }

  await Comment.deleteMany({ issue: issue._id });
  await issue.deleteOne();

  res.json({
    success: true,
    data: { deletedId: id, key: issue.key },
  });
});

