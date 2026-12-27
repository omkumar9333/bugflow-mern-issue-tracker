import { User } from '../models/User.js';
import { Issue } from '../models/Issue.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ name: 1 }).lean();

  const stats = await Issue.aggregate([
    { $match: { assignee: { $ne: null } } },
    {
      $group: {
        _id: { assignee: '$assignee', status: '$status' },
        count: { $sum: 1 },
      },
    },
  ]);

  const countsMap = new Map();
  for (const row of stats) {
    const uid = String(row._id.assignee);
    if (!countsMap.has(uid)) {
      countsMap.set(uid, { open: 0, in_progress: 0, in_review: 0, resolved: 0, closed: 0, total: 0 });
    }
    const entry = countsMap.get(uid);
    entry[row._id.status] = row.count;
    entry.total += row.count;
  }

  const data = users.map((u) => ({
    _id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    jobTitle: u.jobTitle,
    avatarColor: u.avatarColor,
    createdAt: u.createdAt,
    issueCounts: countsMap.get(String(u._id)) || {
      open: 0,
      in_progress: 0,
      in_review: 0,
      resolved: 0,
      closed: 0,
      total: 0,
    },
  }));

  res.json({ success: true, data });
});

