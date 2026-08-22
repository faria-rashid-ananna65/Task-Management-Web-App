import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { HiOutlineSun, HiOutlineMoon, HiOutlineBell, HiOutlineGlobe } from 'react-icons/hi';

export default function Settings() {
  const { dark, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Customize your experience</p>
      </div>

      <div className="card">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
          {dark ? <HiOutlineMoon className="w-5 h-5" /> : <HiOutlineSun className="w-5 h-5" />}
          Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm sm:text-base text-gray-900 dark:text-white">Dark Mode</p>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
          </div>
          <button onClick={toggleTheme} className={`relative w-11 h-6 sm:w-12 sm:h-6 rounded-full transition-colors ${dark ? 'bg-primary-600' : 'bg-gray-300'}`}>
            <div className={`absolute top-0.5 sm:top-1 w-4 h-4 sm:w-5 sm:h-5 bg-white rounded-full transition-transform shadow-sm ${dark ? 'translate-x-6 sm:translate-x-7' : 'translate-x-0.5 sm:translate-x-1'}`} />
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
          <HiOutlineBell className="w-5 h-5" /> Notifications
        </h2>
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm sm:text-base text-gray-900 dark:text-white">Email Notifications</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Receive email updates</p>
            </div>
            <button className="relative w-11 h-6 sm:w-12 sm:h-6 rounded-full bg-primary-600">
              <div className="absolute top-0.5 sm:top-1 right-0.5 sm:right-1 w-4 h-4 sm:w-5 sm:h-5 bg-white rounded-full shadow-sm" />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm sm:text-base text-gray-900 dark:text-white">Push Notifications</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Receive browser notifications</p>
            </div>
            <button className="relative w-11 h-6 sm:w-12 sm:h-6 rounded-full bg-primary-600">
              <div className="absolute top-0.5 sm:top-1 right-0.5 sm:right-1 w-4 h-4 sm:w-5 sm:h-5 bg-white rounded-full shadow-sm" />
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
          <HiOutlineGlobe className="w-5 h-5" /> Account
        </h2>
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center justify-between py-1.5 sm:py-2">
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Name</span>
            <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">{user?.name}</span>
          </div>
          <div className="flex items-center justify-between py-1.5 sm:py-2">
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Email</span>
            <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-1.5 sm:py-2">
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Role</span>
            <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white capitalize">{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
