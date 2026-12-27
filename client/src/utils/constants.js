export const STATUS_OPTIONS = [
  { value: 'open', label: 'Open', bg: '#eff6ff', color: '#1d4ed8', bar: '#3b82f6' },
  { value: 'in_progress', label: 'In Progress', bg: '#fef3c7', color: '#b45309', bar: '#f59e0b' },
  { value: 'in_review', label: 'In Review', bg: '#f3e8ff', color: '#7e22ce', bar: '#a855f7' },
  { value: 'resolved', label: 'Resolved', bg: '#ecfdf5', color: '#047857', bar: '#10b981' },
  { value: 'closed', label: 'Closed', bg: '#f1f5f9', color: '#475569', bar: '#64748b' },
];

export const PRIORITY_OPTIONS = [
  { value: 'critical', label: 'Critical', bg: '#fef2f2', color: '#b91c1c', bar: '#dc2626' },
  { value: 'high', label: 'High', bg: '#fff7ed', color: '#c2410c', bar: '#f97316' },
  { value: 'medium', label: 'Medium', bg: '#fefce8', color: '#a16207', bar: '#eab308' },
  { value: 'low', label: 'Low', bg: '#f0fdf4', color: '#15803d', bar: '#22c55e' },
];

export const TYPE_OPTIONS = [
  { value: 'bug', label: 'Bug', bg: '#fef2f2', color: '#be123c' },
  { value: 'feature', label: 'Feature', bg: '#eef2ff', color: '#4338ca' },
  { value: 'task', label: 'Task', bg: '#f0f9ff', color: '#0369a1' },
  { value: 'improvement', label: 'Improvement', bg: '#ecfdf5', color: '#047857' },
];

export const PROJECT_COLORS = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
];

export const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o]));
export const PRIORITY_MAP = Object.fromEntries(PRIORITY_OPTIONS.map((o) => [o.value, o]));
export const TYPE_MAP = Object.fromEntries(TYPE_OPTIONS.map((o) => [o.value, o]));

