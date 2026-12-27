import { Comment } from '../models/Comment.js';
import { Issue } from '../models/Issue.js';
import { AppError } from '../utils/AppError.js';
import { isValidObjectId } from '../utils/query.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const createComment = asyncHandler(async (req, res) => {
  const { issueId } = req.params;
  if (!isValidObjectId(issueId)) {
    throw new AppError('Invalid issue ID.', 400, 'INVALID_ID');
  }

  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw new AppError('Issue not found.', 404, 'NOT_FOUND');
  }

  const comment = await Comment.create({
    issue: issue._id,
    author: req.user._id,
    body: req.body.body,
  });

  issue.activity.push({
    actor: req.user._id,
    action: 'added a comment',
  });
  await issue.save();

  await comment.populate('author', 'name email avatarColor jobTitle');
  res.status(201).json({ success: true, data: comment });
});

export const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  if (!isValidObjectId(commentId)) {
    throw new AppError('Invalid comment ID.', 400, 'INVALID_ID');
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found.', 404, 'NOT_FOUND');
  }

  if (String(comment.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You can only edit your own comments.', 403, 'FORBIDDEN');
  }

  comment.body = req.body.body;
  comment.edited = true;
  await comment.save();
  await comment.populate('author', 'name email avatarColor jobTitle');

  res.json({ success: true, data: comment });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  if (!isValidObjectId(commentId)) {
    throw new AppError('Invalid comment ID.', 400, 'INVALID_ID');
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found.', 404, 'NOT_FOUND');
  }

  if (String(comment.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You can only delete your own comments.', 403, 'FORBIDDEN');
  }

  await comment.deleteOne();
  res.json({ success: true, data: { deletedId: commentId } });
});

