import { useEffect, useState } from 'react';
import EventCard from '../components/events/EventCard';
import EventFilters from '../components/events/EventFilters';
import Loader from '../components/ui/Loader';

// Mock data - replace with actual API calls
const mockEvents = [
  {
    id: '1',
    title: 'Web Development Workshop',
    description: 'Learn modern web development with React, Node.js, and MongoDB in this hands-on workshop.',
    type: 'workshop',
    startDateTime: '2023-12-15T10:00:00',
    endDateTime: '2023-12-15T16:00:00',
    venue: 'Computer Lab, Block A',
    capacity: 30,
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
  },
  {
    id: '2',
    title: 'Annual Tech Fest',
    description: 'Join us for the biggest technology festival of the year with competitions, talks, and networking opportunities.',
    type: 'fest',
    startDateTime: '2023-12-20T09:00:00',
    endDateTime: '2023-12-22T18:00:00',
    venue: 'Main Auditorium',
    capacity: 200,
    imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
  },
  {
    id: '3',
    title: '24-Hour Hackathon',
    description: 'Build innovative solutions to real-world problems in this intense coding competition.',
    type: 'hackathon',
    startDateTime: '2024-01-10T12:00:00',
    endDateTime: '2024-01-11T12:00:00',
    venue: 'Innovation Center',
    capacity: 50,
    imageUrl: 'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
  }
];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    upcoming: true
  });

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setEvents(mockEvents);
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesType = !filters.type || event.type === filters.type;
    const isUpcoming = new Date(event.startDateTime) > new Date();
    const matchesUpcoming = !filters.upcoming || isUpcoming;
    return matchesType && matchesUpcoming;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Upcoming Events</h1>
      
      <EventFilters filters={filters} setFilters={setFilters} />
      
      {loading ? (
        <Loader />
      ) : filteredEvents.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <p className="text-gray-500">No events found matching your criteria</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}