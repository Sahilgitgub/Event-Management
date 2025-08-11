import { Link } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';

export default function EventCard({ event }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {event.imageUrl && (
        <img 
          src={event.imageUrl} 
          alt={event.title}
          className="w-full h-48 object-cover"
        />
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
          <span className={`px-2 py-1 text-xs rounded-full ${
            event.type === 'workshop' ? 'bg-blue-100 text-blue-800' :
            event.type === 'hackathon' ? 'bg-purple-100 text-purple-800' :
            'bg-green-100 text-green-800'
          }`}>
            {event.type}
          </span>
        </div>
        
        <p className="text-gray-600 text-sm line-clamp-2 mb-4">{event.description}</p>
        
        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex items-center">
            <FiCalendar className="mr-2 flex-shrink-0" />
            {formatDate(event.startDateTime)}
          </div>
          <div className="flex items-center">
            <FiMapPin className="mr-2 flex-shrink-0" />
            {event.venue}
          </div>
          <div className="flex items-center">
            <FiUsers className="mr-2 flex-shrink-0" />
            {event.capacity} spots available
          </div>
        </div>

        <Link
          to={`/events/${event.id}`}
          className="mt-4 w-full inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}