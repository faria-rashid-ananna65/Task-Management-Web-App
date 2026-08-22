import { useState, useEffect } from 'react';
import { adminService } from '../services';
import { CardSkeleton } from '../components/common/Skeleton';
import { RoleBadge, PriorityBadge } from '../components/common/Badge';
import Avatar from '../components/common/Avatar';
import { formatRelativeTime } from '../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineUsers, HiOutlineFolder, HiOutlineCheckCircle, HiOutlineClock,
  HiOutlineSearch, HiOutlineTrash,
} from 'react-icons/hi';

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    try { const { data } = await adminService.getDashboard(); setDashboard(data.dashboard); } catch (e) { toast.error('Failed to load dashboard'); } finally { setLoading(false); }
  };

  const fetchMembers = async () => {
    try { const { data } = await adminService.getMembers({ search: searchQuery }); setMembers(data.members); } catch (e) {}
  };

  const fetchProjects = async () => {
    try { const { data } = await adminService.getProjects(); setProjects(data.projects); } catch (e) {}
  };

  const fetchTasks = async () => {
    try { const { data } = await adminService.getTasks(); setTasks(data.tasks); } catch (e) {}
  };

  useEffect(() => {
    if (activeTab === 'members') fetchMembers();
    if (activeTab === 'projects') fetchProjects();
    if (activeTab === 'tasks') fetchTasks();
  }, [activeTab, searchQuery]);

  const handleTaskStatus = async (taskId, status) => {
    try { await adminService.updateTask(taskId, { status }); toast.success('Status updated'); fetchTasks(); } catch (e) { toast.error('Failed'); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try { await adminService.deleteTask(taskId); toast.success('Task deleted'); fetchTasks(); } catch (e) { toast.error('Failed'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try { await adminService.deleteUser(userId); toast.success('User deleted'); fetchMembers(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>;

  const { stats, recentActivity, tasksByStatus, tasksByPriority } = dashboard || {};

  const statCards = [
    { label: 'Members', value: stats?.totalMembers || 0, icon: HiOutlineUsers, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    { label: 'Online', value: stats?.onlineMembers || 0, icon: HiOutlineCheckCircle, color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' },
    { label: 'Projects', value: stats?.totalProjects || 0, icon: HiOutlineFolder, color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' },
    { label: 'Tasks', value: stats?.totalTasks || 0, icon: HiOutlineCheckCircle, color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' },
  ];

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'members', label: 'Members' },
    { key: 'projects', label: 'Projects' },
    { key: 'tasks', label: 'Tasks' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage members, projects, and tasks</p>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.key ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-card text-gray-600 dark:text-gray-400'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {statCards.map((card, i) => (
              <div key={i} className="card flex items-center gap-3 !p-3 sm:!p-4">
                <div className={`p-2 rounded-xl ${card.color}`}><card.icon className="w-5 h-5" /></div>
                <div>
                  <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Tasks by Status</h2>
              <div className="space-y-2">
                {['todo', 'in-progress', 'review', 'completed'].map((status) => {
                  const count = (tasksByStatus || []).find((s) => s._id === status)?.count || 0;
                  const total = stats?.totalTasks || 1;
                  const colors = { 'todo': 'bg-gray-500', 'in-progress': 'bg-blue-500', 'review': 'bg-purple-500', 'completed': 'bg-green-500' };
                  const labels = { 'todo': 'To Do', 'in-progress': 'In Progress', 'review': 'Review', 'completed': 'Completed' };
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-600 dark:text-gray-400">{labels[status]}</span>
                        <span className="font-medium text-gray-900 dark:text-white">{count}</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 dark:bg-dark-bg rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${colors[status]}`} style={{ width: `${Math.round((count / total) * 100)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Tasks by Priority</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'low', label: 'Low', color: 'bg-blue-500' },
                  { key: 'medium', label: 'Medium', color: 'bg-yellow-500' },
                  { key: 'high', label: 'High', color: 'bg-orange-500' },
                  { key: 'urgent', label: 'Urgent', color: 'bg-red-500' },
                ].map((p) => (
                  <div key={p.key} className="bg-gray-50 dark:bg-dark-bg rounded-xl p-3 text-center">
                    <div className={`w-2.5 h-2.5 ${p.color} rounded-full mx-auto mb-1.5`} />
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{(tasksByPriority || []).find((t) => t._id === p.key)?.count || 0}</p>
                    <p className="text-xs text-gray-500">{p.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Recent Activity</h2>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(recentActivity || []).slice(0, 10).map((log) => (
                <div key={log._id} className="flex items-start gap-3 p-2 bg-gray-50 dark:bg-dark-bg rounded-lg">
                  <Avatar src={log.user?.avatar} name={log.user?.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">{log.details || log.action}</p>
                    <span className="text-[10px] text-gray-400">{formatRelativeTime(log.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="space-y-4">
          <div className="relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search members..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-field pl-9 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {members.map((m) => (
              <div key={m._id} className="card !p-4 flex items-center gap-3">
                <Avatar src={m.avatar} name={m.name} size="md" online={m.isOnline} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{m.name}</p>
                  <p className="text-xs text-gray-500 truncate">{m.email}</p>
                </div>
                <RoleBadge role={m.role} />
                <button onClick={() => handleDeleteUser(m._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400" title="Delete user">
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects Tab */}
      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {projects.map((p) => (
            <div key={p._id} className="card !p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                <h3 className="font-medium text-sm text-gray-900 dark:text-white truncate">{p.name}</h3>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span>{p.completedTasks}/{p.totalTasks} tasks</span>
                <span className="font-medium">{p.percentage}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 dark:bg-dark-bg rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-primary-500" style={{ width: `${p.percentage}%` }} />
              </div>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-[10px] text-gray-400">Owner:</span>
                <span className="text-[10px] text-gray-600 dark:text-gray-300">{p.owner?.name}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task._id} className="card !p-3 flex items-center gap-3">
              <select value={task.status} onChange={(e) => handleTaskStatus(task._id, e.target.value)} className="text-[10px] border border-gray-200 dark:border-dark-border rounded-lg px-1.5 py-1 bg-white dark:bg-dark-bg">
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-500">
                  {task.project && <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: task.project.color }} />{task.project.name}</span>}
                  {task.assignedTo && <span>Assigned to {task.assignedTo.name}</span>}
                </div>
              </div>
              <PriorityBadge priority={task.priority} />
              <button onClick={() => handleDeleteTask(task._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 text-xs">Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
