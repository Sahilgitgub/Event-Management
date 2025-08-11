const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Mock database (in-memory)
let database = {
  users: [
    { 
      id: '1', 
      email: 'teacher@college.edu', 
      password: bcrypt.hashSync('teacher123', 8), 
      name: 'Prof. Smith', 
      role: 'teacher' 
    },
    { 
      id: '2', 
      email: 'student@college.edu', 
      password: bcrypt.hashSync('student123', 8), 
      name: 'John Doe', 
      role: 'student' 
    }
  ],
  events: [
    {
      id: '1',
      title: 'Web Development Workshop',
      description: 'Learn modern web development with React, Node.js, and MongoDB',
      type: 'workshop',
      startDateTime: '2023-12-15T10:00:00',
      endDateTime: '2023-12-15T16:00:00',
      venue: 'Computer Lab, Block A',
      capacity: 30,
      organizerId: '1',
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
    },
    {
      id: '2',
      title: 'Annual Tech Fest',
      description: 'Join us for the biggest technology festival of the year',
      type: 'fest',
      startDateTime: '2023-12-20T09:00:00',
      endDateTime: '2023-12-22T18:00:00',
      venue: 'Main Auditorium',
      capacity: 200,
      organizerId: '1',
      imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
    }
  ],
  registrations: []
};

// JWT Secret
const JWT_SECRET = 'your_jwt_secret_key_here';

// Auth Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// Routes

// Authentication
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  const user = database.users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name }, 
    JWT_SECRET, 
    { expiresIn: '24h' }
  );

  res.json({ 
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

app.post('/api/signup', async (req, res) => {
  const { email, password, name, role } = req.body;
  
  if (database.users.some(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 8);
  const newUser = {
    id: String(database.users.length + 1),
    email,
    password: hashedPassword,
    name,
    role: role || 'student'
  };

  database.users.push(newUser);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }, 
    JWT_SECRET, 
    { expiresIn: '24h' }
  );

  res.status(201).json({ 
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    }
  });
});

// Events
app.get('/api/events', (req, res) => {
  const { type, upcoming } = req.query;
  
  let events = [...database.events];
  
  if (type) {
    events = events.filter(e => e.type === type);
  }
  
  if (upcoming === 'true') {
    const now = new Date();
    events = events.filter(e => new Date(e.startDateTime) > now);
  }
  
  res.json(events);
});

app.get('/api/events/:id', (req, res) => {
  const event = database.events.find(e => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(event);
});

app.post('/api/events', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can create events' });
  }

  const newEvent = {
    id: String(database.events.length + 1),
    ...req.body,
    organizerId: req.user.id,
    createdAt: new Date().toISOString()
  };

  database.events.push(newEvent);
  res.status(201).json(newEvent);
});

app.put('/api/events/:id', authenticateToken, (req, res) => {
  const eventIndex = database.events.findIndex(e => e.id === req.params.id);
  if (eventIndex === -1) return res.status(404).json({ error: 'Event not found' });

  if (database.events[eventIndex].organizerId !== req.user.id) {
    return res.status(403).json({ error: 'You can only update your own events' });
  }

  const updatedEvent = {
    ...database.events[eventIndex],
    ...req.body
  };

  database.events[eventIndex] = updatedEvent;
  res.json(updatedEvent);
});

app.delete('/api/events/:id', authenticateToken, (req, res) => {
  const eventIndex = database.events.findIndex(e => e.id === req.params.id);
  if (eventIndex === -1) return res.status(404).json({ error: 'Event not found' });

  if (database.events[eventIndex].organizerId !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own events' });
  }

  database.events.splice(eventIndex, 1);
  res.sendStatus(204);
});

// Dashboard Data
app.get('/api/dashboard/teacher', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can access this dashboard' });
  }

  const teacherEvents = database.events.filter(e => e.organizerId === req.user.id);
  const now = new Date();
  
  const stats = {
    totalEvents: teacherEvents.length,
    upcomingEvents: teacherEvents.filter(e => new Date(e.startDateTime) > now).length
  };

  res.json({
    stats,
    events: teacherEvents
  });
});

app.get('/api/dashboard/student', authenticateToken, (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can access this dashboard' });
  }

  const now = new Date();
  const upcomingEvents = database.events
    .filter(e => new Date(e.startDateTime) > now)
    .slice(0, 3);

  res.json({
    upcomingEvents
  });
});


// Registration endpoint
app.post('/api/events/:id/register', authenticateToken, async (req, res) => {
  try {
    const eventId = req.params.id;
    const userId = req.user.id;
    
    // Check if event exists
    const event = mockDatabase.events.find(e => e.id === eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    
    // Check if already registered
    const existingRegistration = mockDatabase.registrations.find(
      r => r.eventId === eventId && r.userId === userId
    );
    if (existingRegistration) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }
    
    // Check capacity
    const registrationsCount = mockDatabase.registrations.filter(
      r => r.eventId === eventId
    ).length;
    if (registrationsCount >= event.capacity) {
      return res.status(400).json({ error: 'Event is at full capacity' });
    }
    
    // Add registration
    mockDatabase.registrations.push({
      id: String(mockDatabase.registrations.length + 1),
      eventId,
      userId,
      registeredAt: new Date().toISOString()
    });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Update your events endpoints to include registration count
app.get('/api/events', (req, res) => {
  const events = mockDatabase.events.map(event => {
    const registeredStudents = mockDatabase.registrations.filter(
      r => r.eventId === event.id
    ).length;
    return { ...event, registeredStudents };
  });
  res.json(events);
});

app.get('/api/dashboard/student', authenticateToken, (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const now = new Date();
  const upcomingEvents = mockDatabase.events
    .filter(e => new Date(e.startDateTime) > now)
    .map(event => {
      const registeredStudents = mockDatabase.registrations.filter(
        r => r.eventId === event.id
      ).length;
      const isRegistered = mockDatabase.registrations.some(
        r => r.eventId === event.id && r.userId === req.user.id
      );
      return { ...event, registeredStudents, isRegistered };
    })
    .slice(0, 3);
    
  res.json({ upcomingEvents });
});



// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});