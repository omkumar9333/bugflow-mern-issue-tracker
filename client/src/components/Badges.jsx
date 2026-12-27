import { Bug, Sparkles, CheckSquare, TrendingUp } from 'lucide-react';
import { PRIORITY_MAP, STATUS_MAP, TYPE_MAP } from '../utils/constants.js';

export function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.open;
  return (
    <span className="badge" style={{ background: cfg.bg, color: cfg.color }}>
      <span className="badge-dot" />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_MAP[priority] || PRIORITY_MAP.medium;
  return (
    <span className="badge" style={{ background: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

export function TypeBadge({ type }) {
  const cfg = TYPE_MAP[type] || TYPE_MAP.bug;
  const Icon =
    type === 'bug'
      ? Bug
      : type === 'feature'
        ? Sparkles
        : type === 'task'
          ? CheckSquare
          : TrendingUp;
  return (
    <span className="badge" style={{ background: cfg.bg, color: cfg.color }}>
      <Icon size={12} />
      {cfg.label}
    </span>
  );
}

