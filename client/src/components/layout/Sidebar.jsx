import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { RoleBadge } from '../common/Badge';
import {
  HiOutlineHome,
  HiOutlineFolder,
  HiOutlineCheckCircle,
  HiOutlineCalendar,
  HiOutlineBell,
  HiOutlineChat,
  HiOutlineUser,
  HiOutlineCog,
  HiOutlineLogout,
  HiX,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineShieldCheck,
  HiOutlineEye,
} from 'react-icons/hi';

const memberNavItems = [
  { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
  { to: '/projects', icon: HiOutlineFolder, label: 'Projects' },
  { to: '/tasks', icon: HiOutlineCheckCircle, label: 'Tasks' },
  { to: '/calendar', icon: HiOutlineCalendar, label: 'Calendar' },
  { to: '/notifications', icon: HiOutlineBell, label: 'Notifications' },
  { to: '/messages', icon: HiOutlineChat, label: 'Messages' },
];

const bottomItems = [
  { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  { to: '/settings', icon: HiOutlineCog, label: 'Settings' },
];

export default function Sidebar({ open, onClose }) {
  const { logout, user } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = user?.role === 'owner'
    ? [{ to: '/owner', icon: HiOutlineShieldCheck, label: 'Owner Dashboard' }, ...memberNavItems]
    : user?.role === 'admin'
    ? [{ to: '/admin', icon: HiOutlineEye, label: 'Admin Dashboard' }, ...memberNavItems]
    : memberNavItems;

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-14 px-4 border-b border-gray-200 dark:border-dark-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">TaskFlow</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg">
            <HiX className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `sidebar-link text-sm ${isActive ? 'active' : ''}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-200 dark:border-dark-border space-y-0.5">
          {bottomItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `sidebar-link text-sm ${isActive ? 'active' : ''}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          <button onClick={toggleTheme} className="sidebar-link w-full text-sm">
            {dark ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
            <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <button onClick={handleLogout} className="sidebar-link w-full text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
            <HiOutlineLogout className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>

        <div className="p-3 border-t border-gray-200 dark:border-dark-border">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-dark-bg">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0 ring-2 ring-primary-100 dark:ring-primary-900/50" />
            ) : (
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center flex-shrink-0 ring-2 ring-primary-100 dark:ring-primary-900/50">
                <span className="text-white font-semibold text-sm">{user?.name?.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
              <div className="flex items-center gap-1.5">
                <RoleBadge role={user?.role} />
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
