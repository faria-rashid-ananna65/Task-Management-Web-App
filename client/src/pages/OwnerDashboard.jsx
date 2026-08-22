import { useState, useEffect } from 'react';
import { ownerService } from '../services';
import { CardSkeleton } from '../components/common/Skeleton';
import { RoleBadge } from '../components/common/Badge';
import Avatar from '../components/common/Avatar';
import toast from 'react-hot-toast';
import {
  HiOutlineUsers, HiOutlineShieldCheck, HiOutlineSearch, HiOutlineTrash,
} from 'react-icons/hi';

export default function OwnerDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('');

  useEffect(() => { fetchUsers(); }, [searchQuery, filterRole]);

  const fetchUsers = async () => {
    setLoading(true);
    try { const { data } = await ownerService.getUsers({ search: searchQuery, role: filterRole }); setUsers(data.users); } catch (e) { toast.error('Failed to load users'); } finally { setLoading(false); }
  };

  const handleRoleChange = async (userId, newRole) => {
    try { await ownerService.updateUser(userId, { role: newRole }); toast.success(`User is now ${newRole}`); fetchUsers(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try { await ownerService.deleteUser(userId); toast.success('User deleted'); fetchUsers(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const admins = users.filter((u) => u.role === 'admin');
  const members = users.filter((u) => u.role === 'member');

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Owner Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage admin and member roles</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="card flex items-center gap-3 !p-3 sm:!p-4">
          <div className="p-2 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
            <HiOutlineShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">Admins</p>
            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{admins.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 !p-3 sm:!p-4">
          <div className="p-2 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            <HiOutlineUsers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">Members</p>
            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{members.length}</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
        <div className="relative flex-1 w-full">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search users..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-field pl-9 text-sm" />
        </div>
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="input-field w-auto text-sm">
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="member">Member</option>
        </select>
      </div>

      {/* Users List */}
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : users.length === 0 ? (
        <div className="card text-center py-8 text-gray-500 text-sm">No users found</div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u._id} className="card !p-3 sm:!p-4 flex items-center gap-3">
              <Avatar src={u.avatar} name={u.name} size="md" online={u.isOnline} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{u.name}</p>
                <p className="text-xs text-gray-500 truncate">{u.email}</p>
              </div>
              <RoleBadge role={u.role} />
              <div className="flex items-center gap-1.5">
                {u.role === 'member' ? (
                  <button onClick={() => handleRoleChange(u._id, 'admin')} className="btn-primary text-xs px-3 py-1.5">
                    Promote to Admin
                  </button>
                ) : u.role === 'admin' ? (
                  <button onClick={() => handleRoleChange(u._id, 'member')} className="btn-secondary text-xs px-3 py-1.5">
                    Demote to Member
                  </button>
                ) : null}
                <button onClick={() => handleDeleteUser(u._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400" title="Delete user">
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
