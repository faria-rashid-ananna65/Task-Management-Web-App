import { Link } from 'react-router-dom';
import { HiOutlineHome } from 'react-icons/hi';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg px-4">
      <div className="text-center max-w-sm sm:max-w-md">
        <div className="text-7xl sm:text-8xl font-black text-primary-600 dark:text-primary-400 mb-4 animate-fade-in">404</div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-3">Page Not Found</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2 text-sm">
          <HiOutlineHome className="w-4 h-4 sm:w-5 sm:h-5" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
