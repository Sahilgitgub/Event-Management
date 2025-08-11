import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold text-indigo-600">
              CampusEvents
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/events" className="px-3 py-2 text-gray-700 hover:text-indigo-600">
              Events
            </Link>
            
            {user?.role === 'teacher' && (
              <Link to="/create-event" className="px-3 py-2 text-gray-700 hover:text-indigo-600">
                Create Event
              </Link>
            )}
            
            {user ? (
              <>
                <Link 
                  to={user.role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard'} 
                  className="flex items-center space-x-2"
                >
                  <span className="text-gray-700">{user.name}</span>
                </Link>
                <button 
                  onClick={logout}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link 
                to="/login" 
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}