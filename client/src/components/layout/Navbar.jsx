import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services';
import { formatRelativeTime } from '../../utils/helpers';
import {
  HiOutlineMenu,
  HiOutlineBell,
  HiOutlineSearch,
  HiOutlineX,
  HiOutlineUser,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineChevronDown,
} from 'react-icons/hi';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef(null);

  useEffect(() => { fetchNotifications(); }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const fetchNotifications = async () => {
    try { const { data } = await notificationService.getNotifications(); setNotifications(data.notifications); setUnreadCount(data.unreadCount); } catch (error) {}
  };

  const handleMarkAllRead = async () => {
    try { await notificationService.markAllAsRead(); setUnreadCount(0); setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true }))); } catch (error) {}
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) { navigate(`/tasks?search=${encodeURIComponent(searchQuery.trim())}`); setShowSearch(false); setSearchQuery(''); }
  };

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-dark-card/80 backdrop-blur-lg border-b border-gray-200 dark:border-dark-border">
      <div className="flex items-center justify-between h-14 px-3 sm:px-4 lg:px-6">
        <div className="flex items-center gap-2 sm:gap-4 flex-1">
          <button onClick={onMenuClick} className="lg:hidden p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg">
            <HiOutlineMenu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center bg-gray-100 dark:bg-dark-bg rounded-lg px-3 py-2 w-full max-w-xs lg:max-w-sm xl:max-w-md">
            <HiOutlineSearch className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
            <input type="text" placeholder="Search tasks, projects..." className="bg-transparent flex-1 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-500"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(e); }} onChange={(e) => setSearchQuery(e.target.value)} value={searchQuery} />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={() => setShowSearch(!showSearch)} className="sm:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg">
            <HiOutlineSearch className="w-5 h-5" />
          </button>

          <div className="relative">
            <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg">
              <HiOutlineBell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white text-[10px] sm:text-xs rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-white dark:bg-dark-card rounded-xl shadow-lg border border-gray-200 dark:border-dark-border overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-dark-border">
                    <h3 className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white">Notifications</h3>
                    {unreadCount > 0 && (<button onClick={handleMarkAllRead} className="text-xs text-primary-600 hover:text-primary-700">Mark all read</button>)}
                  </div>
                  <div className="max-h-60 sm:max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-gray-500 text-sm">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div key={n._id} className={`px-4 py-3 border-b border-gray-100 dark:border-dark-border last:border-0 ${!n.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}>
                          <p className="text-xs sm:text-sm text-gray-800 dark:text-gray-200">{n.message}</p>
                          <p className="text-[10px] sm:text-xs text-gray-500 mt-1">{formatRelativeTime(n.createdAt)}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <Link to="/notifications" onClick={() => setShowNotifications(false)} className="block text-center py-2 text-xs sm:text-sm text-primary-600 hover:bg-gray-50 dark:hover:bg-dark-bg">
                    View all notifications
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-1.5 p-1 pr-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg transition-colors">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-primary-100 dark:ring-primary-900/50" />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center ring-2 ring-primary-100 dark:ring-primary-900/50">
                  <span className="text-white font-semibold text-xs">{user?.name?.charAt(0).toUpperCase()}</span>
                </div>
              )}
              <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-300 max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
              <HiOutlineChevronDown className={`hidden md:block w-4 h-4 text-gray-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-dark-card rounded-xl shadow-lg border border-gray-200 dark:border-dark-border overflow-hidden z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-dark-border">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <div className="py-1.5">
                    {user?.role === 'owner' && (
                      <Link to="/owner" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                        <HiOutlineUser className="w-4 h-4" /> Owner Dashboard
                      </Link>
                    )}
                    {user?.role === 'admin' && (
                      <Link to="/admin" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                        <HiOutlineUser className="w-4 h-4" /> Admin Dashboard
                      </Link>
                    )}
                    <Link to="/profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                      <HiOutlineUser className="w-4 h-4" /> My Profile
                    </Link>
                    <Link to="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                      <HiOutlineCog className="w-4 h-4" /> Settings
                    </Link>
                  </div>
                  <div className="border-t border-gray-100 dark:border-dark-border py-1.5">
                    <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
                      <HiOutlineLogout className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="sm:hidden px-3 pb-3">
          <form onSubmit={handleSearch} className="flex items-center bg-gray-100 dark:bg-dark-bg rounded-lg px-3 py-2">
            <HiOutlineSearch className="w-4 h-4 text-gray-400 mr-2" />
            <input type="text" placeholder="Search tasks, projects..." className="bg-transparent flex-1 outline-none text-sm text-gray-900 dark:text-white" autoFocus value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            <button type="button" onClick={() => setShowSearch(false)}><HiOutlineX className="w-4 h-4 text-gray-400" /></button>
          </form>
        </div>
      )}
    </header>
  );
}
