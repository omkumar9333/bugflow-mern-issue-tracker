import { Project } from '../models/Project.js';
import { Issue } from '../models/Issue.js';
import { Comment } from '../models/Comment.js';
import { AppError } from '../utils/AppError.js';
import { isValidObjectId } from '../utils/query.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const listProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find()
    .populate('owner', 'name email avatarColor jobTitle')
    .sort({ createdAt: -1 })
    .lean();

  const counts = await Issue.aggregate([
    {
      $group: {
        _id: '$project',
        total: { $sum: 1 },
        open: {
          $sum: { $cond: [{ $in: ['$status', ['open', 'in_progress', 'in_review']] }, 1, 0] },
        },
        resolved: {
          $sum: { $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0] },
        },
        critical: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$priority', 'critical'] },
                  { $in: ['$status', ['open', 'in_progress', 'in_review']] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const map = new Map(counts.map((c) => [String(c._id), c]));

  const data = projects.map((p) => {
    const stat = map.get(String(p._id));
    return {
      ...p,
      stats: {
        total: stat?.total || 0,
        open: stat?.open || 0,
        resolved: stat?.resolved || 0,
        critical: stat?.critical || 0,
      },
    };
  });

  res.json({ success: true, data });
});

export const getProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid project ID.', 400, 'INVALID_ID');
  }

  const project = await Project.findById(id).populate('owner', 'name email avatarColor jobTitle');
  if (!project) {
    throw new AppError('Project not found.', 404, 'NOT_FOUND');
  }

  res.json({ success: true, data: project });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, key, description, color } = req.body;

  const existing = await Project.findOne({ key });
  if (existing) {
    throw new AppError(`Project key "${key}" is already in use.`, 409, 'DUPLICATE_KEY');
  }

  const project = await Project.create({
    name,
    key,
    description,
    color,
    owner: req.user._id,
  });

  await project.populate('owner', 'name email avatarColor jobTitle');
  res.status(201).json({ success: true, data: project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid project ID.', 400, 'INVALID_ID');
  }

  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found.', 404, 'NOT_FOUND');
  }

  const { name, description, color } = req.body;
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (color !== undefined) project.color = color;

  await project.save();
  await project.populate('owner', 'name email avatarColor jobTitle');

  res.json({ success: true, data: project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid project ID.', 400, 'INVALID_ID');
  }

  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found.', 404, 'NOT_FOUND');
  }

  const issueIds = await Issue.find({ project: id }).distinct('_id');
  if (issueIds.length > 0) {
    await Comment.deleteMany({ issue: { $in: issueIds } });
    await Issue.deleteMany({ project: id });
  }
  await project.deleteOne();

  res.json({
    success: true,
    data: { deletedId: id, deletedIssues: issueIds.length },
  });
});

