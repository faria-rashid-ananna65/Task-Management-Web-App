import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectService, taskService } from '../services';
import { useSocket } from '../context/SocketContext';
import Modal from '../components/common/Modal';
import Avatar from '../components/common/Avatar';
import { PriorityBadge, ProjectStatusBadge, RoleBadge } from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineArrowLeft, HiOutlineUserAdd, HiOutlineTrash } from 'react-icons/hi';

export default function ProjectDetails() {
  const { id } = useParams();
  const { socket } = useSocket();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assignedTo: '' });

  useEffect(() => { fetchProject(); }, [id]);

  useEffect(() => {
    if (socket && id) {
      socket.emit('join:project', id);
      socket.on('task:created', (task) => setTasks((prev) => [...prev, task]));
      socket.on('task:updated', (task) => {
        setTasks((prev) => prev.map((t) => t._id === task._id ? task : t));
      });
      socket.on('task:deleted', ({ taskId }) => setTasks((prev) => prev.filter((t) => t._id !== taskId)));
      return () => {
        socket.emit('leave:project', id);
        socket.off('task:created');
        socket.off('task:updated');
        socket.off('task:deleted');
      };
    }
  }, [socket, id]);

  const fetchProject = async () => {
    try { const { data } = await projectService.getProject(id); setProject(data.project); setTasks(data.tasks); } catch (error) { toast.error('Failed to load project'); } finally { setLoading(false); }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return toast.error('Task title is required');
    try { await taskService.createTask({ ...taskForm, project: id }); toast.success('Task created!'); setShowCreateTask(false); setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignedTo: '' }); } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try { await taskService.updateTask(taskId, { status: newStatus }); setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))); toast.success('Status updated'); } catch (error) { toast.error('Failed'); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try { await taskService.deleteTask(taskId); setTasks((prev) => prev.filter((t) => t._id !== taskId)); toast.success('Task deleted'); } catch (error) { toast.error('Failed'); }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try { await projectService.inviteMember(id, { email: inviteEmail }); toast.success('Member invited!'); setInviteEmail(''); setShowInvite(false); fetchProject(); } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
  };

  const filteredTasks = activeStatus === 'all' ? tasks : tasks.filter((t) => t.status === activeStatus);

  if (loading) return <LoadingSpinner className="mt-20" />;
  if (!project) return <div className="text-center mt-20 text-gray-500 text-sm">Project not found</div>;

  const statusTabs = [
    { key: 'all', label: 'All', count: tasks.length },
    { key: 'todo', label: 'To Do', count: tasks.filter((t) => t.status === 'todo').length },
    { key: 'in-progress', label: 'In Progress', count: tasks.filter((t) => t.status === 'in-progress').length },
    { key: 'review', label: 'Review', count: tasks.filter((t) => t.status === 'review').length },
    { key: 'completed', label: 'Done', count: tasks.filter((t) => t.status === 'completed').length },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/projects" className="btn-ghost p-1.5 sm:p-2"><HiOutlineArrowLeft className="w-5 h-5" /></Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{project.name}</h1>
          </div>
          {project.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{project.description}</p>}
          <div className="flex items-center gap-2 mt-1">
            <ProjectStatusBadge status={project.status || 'planning'} />
            {project.deadline && <span className="text-xs text-gray-400">Due {formatDate(project.deadline)}</span>}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">Members:</span>
          <div className="flex items-center gap-1">
            {project.owner && (
              <div className="flex items-center gap-1">
                <Avatar src={project.owner.avatar} name={project.owner.name} size="sm" />
                <RoleBadge role="owner" />
              </div>
            )}
            {project.members?.filter((m) => m.user?._id !== project.owner?._id).map((m) => (
              <div key={m.user?._id} className="flex items-center gap-1">
                <Avatar src={m.user?.avatar} name={m.user?.name} size="sm" online={m.user?.isOnline} />
                <RoleBadge role={m.role || 'member'} />
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button onClick={() => setShowInvite(true)} className="btn-secondary flex items-center gap-1.5 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <HiOutlineUserAdd className="w-4 h-4" /> Invite
          </button>
          <button onClick={() => setShowCreateTask(true)} className="btn-primary flex items-center gap-1.5 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <HiOutlinePlus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {statusTabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveStatus(tab.key)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${activeStatus === tab.key ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-card text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState icon={HiOutlinePlus} title="No tasks yet" description="Create your first task to get started" action={<button onClick={() => setShowCreateTask(true)} className="btn-primary text-sm">Create Task</button>} />
      ) : (
        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <div key={task._id} className="card !p-3 sm:!p-4 flex items-center gap-2 sm:gap-4 group">
              <select value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)}
                className="text-[10px] sm:text-xs border border-gray-200 dark:border-dark-border rounded-lg px-1.5 sm:px-2 py-1 bg-white dark:bg-dark-bg">
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
              <div className="flex-1 min-w-0">
                <span className="font-medium text-xs sm:text-sm text-gray-900 dark:text-white truncate block">{task.title}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  {task.assignedTo && (
                    <div className="flex items-center gap-1">
                      <Avatar src={task.assignedTo.avatar} name={task.assignedTo.name} size="sm" />
                      <span className="text-[10px] sm:text-xs text-gray-500 hidden sm:inline">{task.assignedTo.name}</span>
                    </div>
                  )}
                  {task.dueDate && <span className="text-[10px] sm:text-xs text-gray-400 hidden sm:inline">Due {formatDate(task.dueDate)}</span>}
                </div>
              </div>
              <PriorityBadge priority={task.priority} />
              <button onClick={() => handleDeleteTask(task._id)} className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 transition-opacity"><HiOutlineTrash className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={showCreateTask} onClose={() => setShowCreateTask(false)} title="Create Task">
        <form onSubmit={handleCreateTask} className="space-y-3 sm:space-y-4">
          <div><label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title</label><input type="text" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className="input-field text-sm" placeholder="Task title" autoFocus /></div>
          <div><label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label><textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} className="input-field text-sm" rows={3} placeholder="Task description" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Priority</label><select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })} className="input-field text-sm"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
            <div><label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Due Date</label><input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="input-field text-sm" /></div>
          </div>
          <div><label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Assign to</label><select value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })} className="input-field text-sm"><option value="">Unassigned</option>{project.members?.map((m) => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}</select></div>
          <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowCreateTask(false)} className="btn-secondary text-sm">Cancel</button><button type="submit" className="btn-primary text-sm">Create Task</button></div>
        </form>
      </Modal>

      <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Invite Member">
        <form onSubmit={handleInvite} className="space-y-3 sm:space-y-4">
          <div><label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label><input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="input-field text-sm" placeholder="user@example.com" /></div>
          <div className="flex justify-end gap-3"><button type="button" onClick={() => setShowInvite(false)} className="btn-secondary text-sm">Cancel</button><button type="submit" className="btn-primary text-sm">Send Invite</button></div>
        </form>
      </Modal>
    </div>
  );
}
