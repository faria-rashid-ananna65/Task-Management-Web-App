import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { taskService, projectService, commentService } from '../services';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';
import Avatar from '../components/common/Avatar';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/Skeleton';
import { formatDate, formatRelativeTime } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineSearch, HiOutlineFilter, HiOutlineChat } from 'react-icons/hi';

export default function Tasks() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [filters, setFilters] = useState({ status: '', priority: '', project: '', search: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', status: 'todo', project: '', assignedTo: '', dueDate: '' });

  useEffect(() => {
    const projectParam = searchParams.get('project');
    if (projectParam) setFilters((prev) => ({ ...prev, project: projectParam }));
  }, [searchParams]);

  useEffect(() => { fetchTasks(); fetchProjects(); }, [filters]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.project) params.project = filters.project;
      if (filters.search) params.search = filters.search;
      const { data } = await taskService.getTasks(params);
      setTasks(data.tasks);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try { const { data } = await projectService.getProjects(); setProjects(data.projects); } catch (error) {}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return toast.error('Task title is required');
    if (!taskForm.project) return toast.error('Please select a project');
    try {
      await taskService.createTask(taskForm);
      toast.success('Task created!');
      setShowCreate(false);
      setTaskForm({ title: '', description: '', priority: 'medium', status: 'todo', project: '', assignedTo: '', dueDate: '' });
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskService.updateTask(taskId, { status });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status } : t)));
      toast.success('Status updated');
    } catch (error) { toast.error('Failed to update'); }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try { await taskService.deleteTask(taskId); setTasks((prev) => prev.filter((t) => t._id !== taskId)); toast.success('Task deleted'); } catch (error) { toast.error('Failed to delete'); }
  };

  const openTaskDetail = async (task) => {
    setSelectedTask(task);
    try { const { data } = await commentService.getComments(task._id); setComments(data.comments); } catch (error) {}
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    try {
      const { data } = await commentService.createComment(selectedTask._id, { text: newComment });
      setComments((prev) => [...prev, data.comment]);
      setNewComment('');
    } catch (error) { toast.error('Failed to add comment'); }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Tasks</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage all your tasks across projects</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-1.5 text-sm w-full sm:w-auto justify-center">
          <HiOutlinePlus className="w-4 h-4" />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-2 sm:space-y-0 sm:flex sm:flex-wrap sm:gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search tasks..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="input-field pl-9 text-sm" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="sm:hidden btn-secondary flex items-center gap-1.5 text-sm w-full justify-center">
          <HiOutlineFilter className="w-4 h-4" /> Filters
        </button>
        <div className={`${showFilters ? 'flex' : 'hidden'} sm:flex flex-wrap gap-2`}>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="input-field w-auto text-sm py-2">
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="completed">Completed</option>
          </select>
          <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })} className="input-field w-auto text-sm py-2">
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <select value={filters.project} onChange={(e) => setFilters({ ...filters, project: e.target.value })} className="input-field w-auto text-sm py-2">
            <option value="">All Projects</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : tasks.length === 0 ? (
        <EmptyState icon={HiOutlineFilter} title="No tasks found" description="Try adjusting your filters or create a new task" />
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task._id} className="card !p-3 sm:!p-4 flex items-center gap-2 sm:gap-4 hover:shadow-md transition-all cursor-pointer" onClick={() => openTaskDetail(task)}>
              <select value={task.status} onChange={(e) => { e.stopPropagation(); handleStatusChange(task._id, e.target.value); }} onClick={(e) => e.stopPropagation()} className="text-[10px] sm:text-xs border border-gray-200 dark:border-dark-border rounded-lg px-1.5 sm:px-2 py-1 bg-white dark:bg-dark-bg">
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
              <div className="flex-1 min-w-0">
                <span className="font-medium text-xs sm:text-sm text-gray-900 dark:text-white truncate block">{task.title}</span>
                <div className="flex items-center gap-2 sm:gap-3 mt-0.5 text-[10px] sm:text-xs text-gray-500">
                  {task.project && (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: task.project.color }} />
                      <span className="hidden sm:inline">{task.project.name}</span>
                    </span>
                  )}
                  {task.dueDate && <span className="hidden sm:inline">Due {formatDate(task.dueDate)}</span>}
                </div>
              </div>
              <PriorityBadge priority={task.priority} />
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Task">
        <form onSubmit={handleCreate} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title</label>
            <input type="text" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className="input-field text-sm" placeholder="Task title" autoFocus />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Project</label>
            <select value={taskForm.project} onChange={(e) => setTaskForm({ ...taskForm, project: e.target.value })} className="input-field text-sm">
              <option value="">Select project</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} className="input-field text-sm" rows={3} placeholder="Task description" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Priority</label>
              <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })} className="input-field text-sm">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Due Date</label>
              <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="input-field text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" className="btn-primary text-sm">Create Task</button>
          </div>
        </form>
      </Modal>

      {/* Task Detail Modal */}
      <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title="Task Details" size="lg">
        {selectedTask && (
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{selectedTask.title}</h3>
            {selectedTask.description && <p className="text-sm text-gray-600 dark:text-gray-400">{selectedTask.description}</p>}
            <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm">
              <div><span className="text-gray-500">Status: </span><StatusBadge status={selectedTask.status} /></div>
              <div><span className="text-gray-500">Priority: </span><PriorityBadge priority={selectedTask.priority} /></div>
              {selectedTask.dueDate && <div><span className="text-gray-500">Due: </span><span className="text-gray-900 dark:text-white">{formatDate(selectedTask.dueDate)}</span></div>}
            </div>
            <div className="border-t border-gray-200 dark:border-dark-border pt-3 sm:pt-4">
              <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-2 sm:mb-3 flex items-center gap-1.5"><HiOutlineChat className="w-4 h-4" /> Comments ({comments.length})</h4>
              <div className="space-y-2 sm:space-y-3 max-h-48 sm:max-h-60 overflow-y-auto">
                {comments.map((c) => (
                  <div key={c._id} className="flex gap-2 sm:gap-3">
                    <Avatar src={c.user?.avatar} name={c.user?.name} size="sm" />
                    <div className="flex-1 bg-gray-50 dark:bg-dark-bg rounded-lg p-2.5 sm:p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">{c.user?.name}</span>
                        <span className="text-[10px] text-gray-400">{formatRelativeTime(c.createdAt)}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddComment} className="flex gap-2 mt-2 sm:mt-3">
                <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} className="input-field flex-1 text-sm py-2" placeholder="Add a comment..." />
                <button type="submit" className="btn-primary px-3 text-sm">Send</button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
