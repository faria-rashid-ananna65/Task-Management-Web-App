import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectService, taskService } from '../services';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton } from '../components/common/Skeleton';
import { ProjectStatusBadge } from '../components/common/Badge';
import Avatar from '../components/common/Avatar';
import { projectColors, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineFolder, HiOutlinePlus, HiOutlineArchive, HiOutlineTrash } from 'react-icons/hi';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1', deadline: '', status: 'planning' });
  const [creating, setCreating] = useState(false);

  useEffect(() => { fetchProjects(); }, [showArchived]);

  const fetchProjects = async () => {
    try {
      const { data } = await projectService.getProjects({ archived: showArchived });
      const projectsWithProgress = await Promise.all(
        data.projects.map(async (project) => {
          try {
            const { data: taskData } = await taskService.getTasks({ project: project._id });
            const tasks = taskData.tasks || [];
            const total = tasks.length;
            const completed = tasks.filter((t) => t.status === 'completed').length;
            const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
            return { ...project, totalTasks: total, completedTasks: completed, inProgressTasks: inProgress, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
          } catch { return { ...project, totalTasks: 0, completedTasks: 0, inProgressTasks: 0, percentage: 0 }; }
        })
      );
      setProjects(projectsWithProgress);
    } catch (error) { toast.error('Failed to load projects'); } finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Project name is required');
    setCreating(true);
    try { await projectService.createProject(form); toast.success('Project created!'); setShowCreate(false); setForm({ name: '', description: '', color: '#6366f1', deadline: '', status: 'planning' }); fetchProjects(); } catch (error) { toast.error(error.response?.data?.message || 'Failed'); } finally { setCreating(false); }
  };

  const handleArchive = async (id) => { try { await projectService.archiveProject(id); toast.success('Project archived'); fetchProjects(); } catch { toast.error('Failed'); } };
  const handleDelete = async (id) => { if (!window.confirm('Delete this project and all its tasks?')) return; try { await projectService.deleteProject(id); toast.success('Project deleted'); fetchProjects(); } catch (error) { toast.error(error.response?.data?.message || 'Failed'); } };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{showArchived ? 'Archived projects' : 'Your active projects'}</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button onClick={() => setShowArchived(!showArchived)} className="btn-secondary flex items-center gap-1.5 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <HiOutlineArchive className="w-4 h-4" /> {showArchived ? 'Active' : 'Archived'}
          </button>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-1.5 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <HiOutlinePlus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : projects.length === 0 ? (
        <EmptyState icon={HiOutlineFolder} title={showArchived ? 'No archived projects' : 'No projects yet'} description={showArchived ? 'Archived projects will appear here' : 'Create your first project to get started'}
          action={!showArchived && <button onClick={() => setShowCreate(true)} className="btn-primary text-sm">Create Project</button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {projects.map((project) => (
            <div key={project._id} className="card hover:shadow-md transition-all group !p-4 sm:!p-5">
              <div className="flex items-start justify-between mb-2">
                <Link to={`/projects/${project._id}`} className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                  <h3 className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">{project.name}</h3>
                </Link>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleArchive(project._id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg text-gray-400"><HiOutlineArchive className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(project._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400"><HiOutlineTrash className="w-4 h-4" /></button>
                </div>
              </div>

              {project.description && <p className="text-xs text-gray-500 dark:text-gray-400 mb-2.5 line-clamp-2">{project.description}</p>}

              <div className="flex items-center gap-2 mb-2.5">
                <ProjectStatusBadge status={project.status} />
                {project.deadline && <span className="text-[10px] text-gray-400">Due {formatDate(project.deadline)}</span>}
              </div>

              {/* Progress Bar */}
              <div className="mb-2.5">
                <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400 mb-1">
                  <span>{project.completedTasks}/{project.totalTasks} tasks done</span>
                  <span className="font-medium">{project.percentage}%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 dark:bg-dark-bg rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-primary-500 transition-all duration-500" style={{ width: `${project.percentage}%` }} />
                </div>
              </div>

              {/* Members */}
              <div className="flex -space-x-1.5">
                {project.owner && <Avatar src={project.owner.avatar} name={project.owner.name} size="sm" />}
                {project.members?.filter((m) => m.user?._id !== project.owner?._id).slice(0, 3).map((m) => (
                  <Avatar key={m.user?._id} src={m.user?.avatar} name={m.user?.name} size="sm" />
                ))}
                {project.members?.length > 4 && <span className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-[10px] font-medium">+{project.members.length - 4}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Project">
        <form onSubmit={handleCreate} className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field text-sm" placeholder="Project name" autoFocus />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field text-sm" rows={3} placeholder="Brief description" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field text-sm">
                <option value="planning">Planning</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Deadline</label>
              <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="input-field text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Color</label>
            <div className="flex gap-2 flex-wrap">
              {projectColors.map((color) => (
                <button key={color} type="button" onClick={() => setForm({ ...form, color })}
                  className={`w-7 h-7 rounded-full transition-transform ${form.color === color ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-110'}`}
                  style={{ backgroundColor: color }} />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={creating} className="btn-primary text-sm">{creating ? 'Creating...' : 'Create Project'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
