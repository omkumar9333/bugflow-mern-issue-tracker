import { getInitials } from '../utils/formatters.js';

export function Avatar({ user, size = 28 }) {
  if (!user) {
    return (
      <span
        className="avatar"
        style={{
          width: size,
          height: size,
          fontSize: Math.max(10, Math.round(size * 0.42)),
          background: '#cbd5e1',
          color: '#475569',
        }}
        title="Unassigned"
      >
        —
      </span>
    );
  }
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.38)),
        background: user.avatarColor || '#4F46E5',
      }}
      title={user.name}
    >
      {getInitials(user.name)}
    </span>
  );
}

