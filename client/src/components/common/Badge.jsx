import { priorityColors, statusColors, statusLabels, priorityLabels } from '../../utils/helpers';

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge ${priorityColors[priority]}`}>
      {priorityLabels[priority]}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${statusColors[status]}`}>
      {statusLabels[status]}
    </span>
  );
}

const roleConfig = {
  owner: { label: 'Owner', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  admin: { label: 'Admin', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  member: { label: 'Member', color: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' },
};

export function RoleBadge({ role }) {
  const config = roleConfig[role] || roleConfig.member;
  return (
    <span className={`badge text-[10px] ${config.color}`}>
      {config.label}
    </span>
  );
}

const projectStatusConfig = {
  planning: { label: 'Planning', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
};

export function ProjectStatusBadge({ status }) {
  const config = projectStatusConfig[status] || projectStatusConfig.planning;
  return (
    <span className={`badge text-[10px] ${config.color}`}>
      {config.label}
    </span>
  );
}

export function Badge({ children, color = 'gray', className = '' }) {
  const colors = {
    gray: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  };

  return (
    <span className={`badge ${colors[color]} ${className}`}>
      {children}
    </span>
  );
}
