import { useState, useEffect } from 'react';
import { notificationService } from '../services';
import { formatRelativeTime } from '../utils/helpers';
import Avatar from '../components/common/Avatar';
import EmptyState from '../components/common/EmptyState';
import toast from 'react-hot-toast';
import { HiOutlineBell, HiOutlineCheck, HiOutlineTrash } from 'react-icons/hi';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try { const { data } = await notificationService.getNotifications(); setNotifications(data.notifications); } catch (error) { toast.error('Failed to load notifications'); } finally { setLoading(false); }
  };

  const handleMarkAllRead = async () => {
    try { await notificationService.markAllAsRead(); setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true }))); toast.success('All marked as read'); } catch (error) { toast.error('Failed'); }
  };

  const handleMarkRead = async (id) => {
    try { await notificationService.markAsRead(id); setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))); } catch (error) {}
  };

  const handleDelete = async (id) => {
    try { await notificationService.deleteNotification(id); setNotifications((prev) => prev.filter((n) => n._id !== id)); } catch (error) { toast.error('Failed to delete'); }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary flex items-center gap-1.5 text-xs sm:text-sm">
            <HiOutlineCheck className="w-4 h-4" /> <span className="hidden sm:inline">Mark all read</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-2 sm:space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card animate-pulse flex items-center gap-3 sm:gap-4 !p-3 sm:!p-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-1.5"><div className="h-3 sm:h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" /><div className="h-2.5 sm:h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" /></div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState icon={HiOutlineBell} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-1.5 sm:space-y-2">
          {notifications.map((n) => (
            <div key={n._id} className={`card !p-3 sm:!p-4 flex items-start gap-2.5 sm:gap-4 transition-all ${!n.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10 border-primary-200 dark:border-primary-800' : ''}`}>
              <Avatar src={n.sender?.avatar} name={n.sender?.name} size="md" />
              <div className="flex-1 min-w-0">
                <p className={`text-xs sm:text-sm ${!n.isRead ? 'font-medium' : ''} text-gray-900 dark:text-white`}>{n.message}</p>
                <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">{formatRelativeTime(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-0.5 flex-shrink-0">
                {!n.isRead && <button onClick={() => handleMarkRead(n._id)} className="p-1 sm:p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg text-gray-400"><HiOutlineCheck className="w-4 h-4" /></button>}
                <button onClick={() => handleDelete(n._id)} className="p-1 sm:p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500"><HiOutlineTrash className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
