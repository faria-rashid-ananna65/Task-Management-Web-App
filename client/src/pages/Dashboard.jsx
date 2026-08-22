import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService, taskService, projectService } from '../services';
import { CardSkeleton } from '../components/common/Skeleton';
import { StatusBadge } from '../components/common/Badge';
import { formatRelativeTime } from '../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineFolder,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineTrendingUp,
  HiOutlinePlus,
} from 'react-icons/hi';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [quickTask, setQuickTask] = useState({ title: '', project: '', priority: 'medium' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchDashboard();
    fetchProjects();
  }, []);

  const fetchDashboard = async () => {
    try { const { data } = await dashboardService.getDashboard(); setDashboard(data.dashboard); } catch (error) { toast.error('Failed to load dashboard'); } finally { setLoading(false); }
  };

  const fetchProjects = async () => {
    try { const { data } = await projectService.getProjects(); setProjects(data.projects); } catch (error) {}
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTask.title.trim()) return toast.error('Task title is required');
    if (!quickTask.project) return toast.error('Please select a project');
    setAdding(true);
    try {
      await taskService.createTask(quickTask);
      toast.success('Task added!');
      setQuickTask({ title: '', project: '', priority: 'medium' });
      fetchDashboard();
    } catch (error) { toast.error(error.response?.data?.message || 'Failed to add task'); } finally { setAdding(false); }
  };

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <CardSkeleton count={3} />
      </div>
    );
  }

  const { stats, recentTasks, tasksByStatus, tasksByPriority, projectProgress } = dashboard || {};

  const statCards = [
    { label: 'Projects', value: stats?.totalProjects || 0, icon: HiOutlineFolder, color: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' },
    { label: 'Tasks', value: stats?.totalTasks || 0, icon: HiOutlineCheckCircle, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    { label: 'Done', value: stats?.completedTasks || 0, icon: HiOutlineTrendingUp, color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' },
    { label: 'Pending', value: stats?.pendingTasks || 0, icon: HiOutlineClock, color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' },
  ];

  const statusMap = {};
  (tasksByStatus || []).forEach((s) => { statusMap[s._id] = s.count; });
  const priorityMap = {};
  (tasksByPriority || []).forEach((p) => { priorityMap[p._id] = p.count; });

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Welcome back! Here's your overview.</p>
      </div>

      {/* Quick Add Task */}
      <div className="card !p-3 sm:!p-4">
        <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 flex-1 bg-gray-50 dark:bg-dark-bg rounded-lg px-3 py-2">
            <HiOutlinePlus className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input type="text" value={quickTask.title} onChange={(e) => setQuickTask({ ...quickTask, title: e.target.value })} className="bg-transparent flex-1 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-500" placeholder="Add a new task..." />
          </div>
          <div className="flex gap-2">
            <select value={quickTask.project} onChange={(e) => setQuickTask({ ...quickTask, project: e.target.value })} className="input-field w-auto text-xs sm:text-sm py-2 flex-1 sm:flex-none">
              <option value="">Project</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
            <select value={quickTask.priority} onChange={(e) => setQuickTask({ ...quickTask, priority: e.target.value })} className="input-field w-auto text-xs sm:text-sm py-2">
              <option value="low">Low</option>
              <option value="medium">Med</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <button type="submit" disabled={adding} className="btn-primary px-3 sm:px-4 py-2 text-xs sm:text-sm flex items-center gap-1.5 flex-shrink-0">
              {adding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <HiOutlinePlus className="w-4 h-4" />}
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="card flex items-center gap-3 sm:gap-4 !p-3 sm:!p-6">
            <div className={`p-2 sm:p-3 rounded-xl ${card.color}`}>
              <card.icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Task Status */}
        <div className="card">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">Task Status</h2>
          <div className="space-y-2.5 sm:space-y-3">
            {['todo', 'in-progress', 'review', 'completed'].map((status) => {
              const count = statusMap[status] || 0;
              const total = stats?.totalTasks || 1;
              const pct = Math.round((count / total) * 100);
              const colors = { 'todo': 'bg-gray-500', 'in-progress': 'bg-blue-500', 'review': 'bg-purple-500', 'completed': 'bg-green-500' };
              const labels = { 'todo': 'To Do', 'in-progress': 'In Progress', 'review': 'Review', 'completed': 'Completed' };
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">{labels[status]}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{count}</span>
                  </div>
                  <div className="w-full h-1.5 sm:h-2 bg-gray-100 dark:bg-dark-bg rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${colors[status]} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="card">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">Tasks by Priority</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              { key: 'low', label: 'Low', color: 'bg-blue-500' },
              { key: 'medium', label: 'Medium', color: 'bg-yellow-500' },
              { key: 'high', label: 'High', color: 'bg-orange-500' },
              { key: 'urgent', label: 'Urgent', color: 'bg-red-500' },
            ].map((p) => (
              <div key={p.key} className="bg-gray-50 dark:bg-dark-bg rounded-xl p-3 sm:p-4 text-center">
                <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${p.color} rounded-full mx-auto mb-1.5 sm:mb-2`} />
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{priorityMap[p.key] || 0}</p>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{p.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project Progress */}
      {projectProgress && projectProgress.length > 0 && (
        <div className="card">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">Project Progress</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {projectProgress.map((project) => (
              <Link key={project._id} to={`/projects/${project._id}`} className="bg-gray-50 dark:bg-dark-bg rounded-xl p-3 sm:p-4 hover:shadow-md transition-all">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                  <span className="font-medium text-sm text-gray-900 dark:text-white truncate">{project.name}</span>
                </div>
                <div className="w-full h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-primary-500 transition-all duration-500" style={{ width: `${project.percentage}%` }} />
                </div>
                <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                  {project.completed}/{project.total} ({project.percentage}%)
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="card">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
          <Link to="/tasks" className="text-xs sm:text-sm text-primary-600 hover:text-primary-700">View all</Link>
        </div>
        {recentTasks && recentTasks.length > 0 ? (
          <div className="space-y-2 sm:space-y-3">
            {recentTasks.map((task) => (
              <div key={task._id} className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-gray-50 dark:bg-dark-bg rounded-lg">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full flex-shrink-0" style={{ backgroundColor: task.project?.color || '#6366f1' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">{task.title}</p>
                  <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">
                    {task.project?.name} · {formatRelativeTime(task.updatedAt)}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-gray-500 py-6 sm:py-8">No recent activity</p>
        )}
      </div>
    </div>
  );
}
