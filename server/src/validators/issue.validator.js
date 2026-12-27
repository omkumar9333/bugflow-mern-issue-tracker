import { z } from 'zod';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from '../models/Issue.js';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

const optionalObjectId = z
  .union([z.string().regex(objectIdRegex, 'Invalid ID format'), z.literal(''), z.null()])
  .optional()
  .transform((val) => (val === '' ? null : val));

const optionalDate = z
  .union([z.string().datetime({ offset: true }), z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal(''), z.null()])
  .optional()
  .transform((val) => {
    if (!val) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  });

const labelsSchema = z
  .array(z.string().trim().min(1).max(30))
  .max(10, 'At most 10 labels allowed')
  .transform((arr) => [...new Set(arr.map((l) => l.toLowerCase()))]);

export const createIssueSchema = z.object({
  project: z.string().regex(objectIdRegex, 'Please select a valid project'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(5000).optional().default(''),
  reproSteps: z.string().trim().max(3000).optional().default(''),
  type: z.enum(ISSUE_TYPES).optional().default('bug'),
  status: z.enum(ISSUE_STATUSES).optional().default('open'),
  priority: z.enum(ISSUE_PRIORITIES).optional().default('medium'),
  labels: labelsSchema.optional().default([]),
  assignee: optionalObjectId,
  dueDate: optionalDate,
});

export const updateIssueSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().max(5000).optional(),
  reproSteps: z.string().trim().max(3000).optional(),
  type: z.enum(ISSUE_TYPES).optional(),
  status: z.enum(ISSUE_STATUSES).optional(),
  priority: z.enum(ISSUE_PRIORITIES).optional(),
  labels: labelsSchema.optional(),
  assignee: optionalObjectId,
  dueDate: optionalDate,
});

export const listIssuesQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  project: z.string().regex(objectIdRegex).optional(),
  status: z.string().trim().optional(),
  priority: z.string().trim().optional(),
  type: z.string().trim().optional(),
  assignee: z.string().trim().optional(),
  label: z.string().trim().max(30).optional(),
  sort: z
    .enum(['newest', 'oldest', 'updated', 'priority', 'dueDate'])
    .optional()
    .default('updated'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

