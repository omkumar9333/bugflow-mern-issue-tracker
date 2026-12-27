import { Issue } from '../models/Issue.js';
import { Project } from '../models/Project.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [
    totalIssues,
    totalProjects,
    assignedToMe,
    resolvedThisWeek,
    byStatusRaw,
    byPriorityRaw,
    byTypeRaw,
    recentIssues,
    urgentIssues,
  ] = await Promise.all([
    Issue.countDocuments(),
    Project.countDocuments(),
    Issue.countDocuments({
      assignee: req.user._id,
      status: { $in: ['open', 'in_progress', 'in_review'] },
    }),
    Issue.countDocuments({
      resolvedAt: { $gte: sevenDaysAgo },
      status: { $in: ['resolved', 'closed'] },
    }),
    Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Issue.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Issue.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
    Issue.find()
      .select('key title type status priority project assignee updatedAt')
      .populate('project', 'name key color')
      .populate('assignee', 'name avatarColor')
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean(),
    Issue.find({
      priority: { $in: ['critical', 'high'] },
      status: { $in: ['open', 'in_progress', 'in_review'] },
    })
      .select('key title type status priority project assignee dueDate')
      .populate('project', 'name key color')
      .populate('assignee', 'name avatarColor')
      .sort({ priorityRank: -1, dueDate: 1 })
      .limit(5)
      .lean(),
  ]);

  const toMap = (rows, keys) => {
    const out = Object.fromEntries(keys.map((k) => [k, 0]));
    for (const r of rows) {
      if (r._id in out) out[r._id] = r.count;
    }
    return out;
  };

  const byStatus = toMap(byStatusRaw, ['open', 'in_progress', 'in_review', 'resolved', 'closed']);
  const byPriority = toMap(byPriorityRaw, ['critical', 'high', 'medium', 'low']);
  const byType = toMap(byTypeRaw, ['bug', 'feature', 'task', 'improvement']);

  const openCount = byStatus.open + byStatus.in_progress + byStatus.in_review;
  const criticalOpen = await Issue.countDocuments({
    priority: 'critical',
    status: { $in: ['open', 'in_progress', 'in_review'] },
  });

  res.json({
    success: true,
    data: {
      summary: {
        totalIssues,
        totalProjects,
        openCount,
        inProgressCount: byStatus.in_progress,
        criticalOpen,
        assignedToMe,
        resolvedThisWeek,
      },
      byStatus,
      byPriority,
      byType,
      recentIssues,
      urgentIssues,
    },
  });
});

