import { Link } from 'react-router-dom';
import { FiPlus, FiCalendar, FiUsers } from 'react-icons/fi';

export default function TeacherDashboard() {
  // Mock data - replace with actual API calls
  const stats = {
    totalEvents: 5,
    upcomingEvents: 2
  };

  const events = [
    {
      id: '1',
      title: 'Web Development Workshop',
      type: 'workshop',
      startDateTime: '2023-12-15T10:00:00'
    },
    {
      id: '2',
      title: 'Annual Tech Fest',
      type: 'fest',
      startDateTime: '2023-12-20T09:00:00'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
        <Link
          to="/create-event"
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          <FiPlus className="mr-2" />
          Create Event
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FiCalendar className="text-indigo-600 text-2xl mr-4" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Total Events</h3>
              <p className="text-3xl font-bold">{stats.totalEvents}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FiUsers className="text-indigo-600 text-2xl mr-4" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Upcoming Events</h3>
              <p className="text-3xl font-bold">{stats.upcomingEvents}</p>
            </div>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-4">Your Events</h2>
      {events.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <p className="text-gray-500">You haven't created any events yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <div key={event.id} className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium">{event.title}</h3>
              <p className="mt-2 text-sm text-gray-500">
                {new Date(event.startDateTime).toLocaleDateString()}
              </p>
              <div className="mt-4 flex justify-between">
                <Link
                  to={`/events/${event.id}`}
                  className="text-indigo-600 hover:text-indigo-800"
                >
                  View
                </Link>
                <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                  {event.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}