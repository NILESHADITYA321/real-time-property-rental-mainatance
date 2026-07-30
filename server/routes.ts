import express, { Request, Response } from 'express';
import { db } from './db.js';
import { User, UserRole, MaintenanceStatus, PriorityLevel, BookingStatus } from '../src/types.js';

export const router = express.Router();

// Helper middleware to extract mock user from Authorization header or Query param
const getUserFromReq = (req: Request): User | null => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const userId = authHeader.split(' ')[1];
    return db.getUserById(userId) || null;
  }
  const userIdQuery = req.query.userId as string;
  if (userIdQuery) {
    return db.getUserById(userIdQuery) || null;
  }
  return null;
};

// Real-Time Events (Server-Sent Events)
router.get('/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send initial ping
  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`);

  const unsubscribe = db.subscribeEvents((event) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  });

  req.on('close', () => {
    unsubscribe();
  });
});

// AUTH ROUTES
router.post('/auth/login', (req: Request, res: Response) => {
  const { email, role } = req.body;
  let user: User | undefined;

  if (email) {
    user = db.getUserByEmail(email);
  } else if (role) {
    user = db.getUsers().find(u => u.role === role);
  }

  if (!user) {
    // If not found, create a demo session user
    user = db.getUsers()[0];
  }

  res.json({
    token: user.id,
    user
  });
});

router.post('/auth/register', (req: Request, res: Response) => {
  const { name, email, role, phone, propertyId, unitNumber, specialization } = req.body;

  if (!name || !email || !role) {
    res.status(400).json({ error: 'Name, email, and role are required.' });
    return;
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    res.status(400).json({ error: 'User with this email already exists.' });
    return;
  }

  const newUser = db.createUser({
    name,
    email,
    role: role as UserRole,
    phone,
    propertyId,
    unitNumber,
    specialization,
    avatarUrl: `https://images.unsplash.com/photo-${1535713875002 + Math.floor(Math.random() * 1000)}?auto=format&fit=crop&q=80&w=200`
  });

  res.status(201).json({
    token: newUser.id,
    user: newUser
  });
});

router.get('/auth/me', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  res.json({ user });
});

// USERS
router.get('/users', (req: Request, res: Response) => {
  const role = req.query.role as string;
  let users = db.getUsers();
  if (role) {
    users = users.filter(u => u.role === role);
  }
  res.json(users);
});

// PROPERTIES
router.get('/properties', (req: Request, res: Response) => {
  res.json(db.getProperties());
});

router.post('/properties', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Only owners and admins can create properties.' });
    return;
  }

  const { name, location, address, description, totalUnits, occupiedUnits, imageUrl } = req.body;
  if (!name || !address) {
    res.status(400).json({ error: 'Name and address are required.' });
    return;
  }

  const prop = db.createProperty({
    name,
    location: location || 'Central City',
    address,
    description: description || 'Modern luxury residential space.',
    ownerId: user.id,
    ownerName: user.name,
    totalUnits: Number(totalUnits) || 10,
    occupiedUnits: Number(occupiedUnits) || 8,
    status: 'active',
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=800',
    amenities: []
  }, user);

  res.status(201).json(prop);
});

router.put('/properties/:id', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const updated = db.updateProperty(req.params.id, req.body, user);
  if (!updated) {
    res.status(404).json({ error: 'Property not found' });
    return;
  }
  res.json(updated);
});

router.delete('/properties/:id', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const success = db.deleteProperty(req.params.id, user);
  res.json({ success });
});

router.post('/properties/:id/assign-tenant', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const { tenantId, unitNumber } = req.body;
  const result = db.assignTenantToProperty(req.params.id, tenantId, unitNumber, user);
  if (!result) {
    res.status(400).json({ error: 'Invalid property or tenant ID.' });
    return;
  }
  res.json(result);
});

// MAINTENANCE
router.get('/maintenance', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  let requests = db.getMaintenanceRequests();

  if (user) {
    if (user.role === 'tenant') {
      requests = requests.filter(r => r.tenantId === user.id);
    } else if (user.role === 'staff') {
      // Staff see assigned requests or unassigned pending requests
      requests = requests.filter(r => r.assignedStaffId === user.id || r.status === 'Pending' || r.status === 'Assigned');
    }
  }

  res.json(requests);
});

router.post('/maintenance', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Login required' });
    return;
  }

  const { propertyId, unitNumber, issueTitle, description, priority, category, imageUrl } = req.body;
  if (!propertyId || !issueTitle || !description) {
    res.status(400).json({ error: 'Property, title, and description are required.' });
    return;
  }

  const request = db.createMaintenanceRequest({
    propertyId,
    unitNumber: unitNumber || user.unitNumber || 'Unit General',
    issueTitle,
    description,
    priority: (priority as PriorityLevel) || 'Medium',
    category: category || 'General',
    imageUrl
  }, user);

  res.status(201).json(request);
});

router.put('/maintenance/:id/assign', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Only owners or admins can assign staff.' });
    return;
  }

  const { staffId } = req.body;
  const updated = db.assignStaffToMaintenance(req.params.id, staffId, user);
  if (!updated) {
    res.status(400).json({ error: 'Invalid request or staff ID.' });
    return;
  }
  res.json(updated);
});

router.put('/maintenance/:id/status', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { status, note, resolutionNotes } = req.body;
  const updated = db.updateMaintenanceStatus(
    req.params.id,
    status as MaintenanceStatus,
    note,
    resolutionNotes,
    user
  );

  if (!updated) {
    res.status(404).json({ error: 'Request not found' });
    return;
  }
  res.json(updated);
});

router.delete('/maintenance/:id', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const success = db.deleteMaintenanceRequest(req.params.id, user);
  res.json({ success });
});

// AMENITIES
router.get('/amenities', (req: Request, res: Response) => {
  res.json(db.getAmenities());
});

router.post('/amenities', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const { propertyId, name, category, capacity, description, openTime, closeTime, rules, imageUrl } = req.body;
  if (!propertyId || !name) {
    res.status(400).json({ error: 'Property ID and name required.' });
    return;
  }

  const prop = db.getPropertyById(propertyId);
  const newAmenity = db.createAmenity({
    propertyId,
    propertyName: prop ? prop.name : 'Property',
    name,
    category: category || 'General',
    capacity: Number(capacity) || 10,
    description: description || '',
    openTime: openTime || '06:00',
    closeTime: closeTime || '22:00',
    rules: rules || [],
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=80&w=600',
    status: 'available'
  }, user);

  res.status(201).json(newAmenity);
});

router.put('/amenities/:id', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const updated = db.updateAmenity(req.params.id, req.body, user);
  if (!updated) {
    res.status(404).json({ error: 'Amenity not found' });
    return;
  }
  res.json(updated);
});

router.delete('/amenities/:id', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const success = db.deleteAmenity(req.params.id, user);
  res.json({ success });
});

// BOOKINGS
router.get('/bookings', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  let bookings = db.getBookings();

  if (user && user.role === 'tenant') {
    bookings = bookings.filter(b => b.userId === user.id);
  }

  res.json(bookings);
});

router.post('/bookings/check-conflict', (req: Request, res: Response) => {
  const { amenityId, bookingDate, startTime, endTime, ignoreBookingId } = req.body;
  if (!amenityId || !bookingDate || !startTime || !endTime) {
    res.status(400).json({ error: 'amenityId, bookingDate, startTime, and endTime are required.' });
    return;
  }

  const result = db.checkBookingConflict(amenityId, bookingDate, startTime, endTime, ignoreBookingId);
  res.json(result);
});

router.post('/bookings', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Login required' });
    return;
  }

  const { amenityId, bookingDate, startTime, endTime } = req.body;
  if (!amenityId || !bookingDate || !startTime || !endTime) {
    res.status(400).json({ error: 'amenityId, bookingDate, startTime, and endTime required.' });
    return;
  }

  try {
    const booking = db.createBooking(amenityId, bookingDate, startTime, endTime, user);
    res.status(201).json(booking);
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to create booking' });
  }
});

router.post('/bookings/:id/checkin', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const updated = db.updateBookingStatus(req.params.id, 'checked_in', user);
  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  res.json(updated);
});

router.post('/bookings/:id/checkout', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const updated = db.updateBookingStatus(req.params.id, 'completed', user);
  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  res.json(updated);
});

router.delete('/bookings/:id', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const success = db.cancelBooking(req.params.id, user);
  res.json({ success });
});

// NOTIFICATIONS
router.get('/notifications', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.json([]);
    return;
  }
  res.json(db.getNotifications(user.id));
});

router.put('/notifications/read-all', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  db.markAllNotificationsRead(user.id);
  res.json({ success: true });
});

router.put('/notifications/:id/read', (req: Request, res: Response) => {
  const user = getUserFromReq(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  db.markNotificationRead(req.params.id, user.id);
  res.json({ success: true });
});

// REPORTS & METRICS
router.get('/reports', (req: Request, res: Response) => {
  res.json(db.getReportMetrics());
});
