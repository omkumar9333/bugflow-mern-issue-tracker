import { Router } from 'express';
import {
  listIssues,
  getIssue,
  createIssue,
  updateIssue,
  deleteIssue,
} from '../controllers/issue.controller.js';
import { createComment } from '../controllers/comment.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createIssueSchema,
  updateIssueSchema,
  listIssuesQuerySchema,
} from '../validators/issue.validator.js';
import { createCommentSchema } from '../validators/comment.validator.js';

const router = Router();

router.use(requireAuth);
router.get('/', validate(listIssuesQuerySchema, 'query'), listIssues);
router.get('/:id', getIssue);
router.post('/', validate(createIssueSchema), createIssue);
router.patch('/:id', validate(updateIssueSchema), updateIssue);
router.delete('/:id', deleteIssue);
router.post('/:issueId/comments', validate(createCommentSchema), createComment);

export default router;

