import {
  User,
  Property,
  MaintenanceRequest,
  Amenity,
  AmenityBooking,
  AppNotification,
  ActivityLog,
  ReportMetrics,
  MaintenanceStatus,
  PriorityLevel,
  BookingStatus
} from '../src/types.js';

// Pre-seeded database with realistic data
class MockDatabase {
  users: User[] = [
    {
      id: 'usr-tenant-1',
      name: 'Nilesh Aditya',
      email: 'tenant@proppulse.com',
      role: 'tenant',
      phone: '+91 98765 43210',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      unitNumber: 'Unit 302',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'usr-tenant-2',
      name: 'Priya Patel',
      email: 'priya@proppulse.com',
      role: 'tenant',
      phone: '+91 98123 45678',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      unitNumber: 'Unit 410',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'usr-owner-1',
      name: 'Aarav Sharma',
      email: 'owner@proppulse.com',
      role: 'owner',
      phone: '+91 99000 11223',
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'usr-staff-1',
      name: 'Vikram Singh',
      email: 'staff@proppulse.com',
      role: 'staff',
      phone: '+91 98333 44444',
      specialization: 'HVAC & Plumbing',
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'usr-staff-2',
      name: 'Rajesh Kumar',
      email: 'rajesh@proppulse.com',
      role: 'staff',
      phone: '+91 98777 88888',
      specialization: 'Electrical & General Repairs',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'usr-admin-1',
      name: 'Ananya Iyer',
      email: 'admin@proppulse.com',
      role: 'admin',
      phone: '+91 98111 22222',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200'
    }
  ];

  properties: Property[] = [
    {
      id: 'prop-1',
      name: 'Sunset Heights Luxury Apartments',
      location: 'Downtown District',
      address: '1200 Grand Avenue, Metropolis, CA 90210',
      description: 'Modern high-rise residential complex featuring panoramic skyline views, smart home access, and premium resort amenities.',
      ownerId: 'usr-owner-1',
      ownerName: 'Aarav Sharma',
      totalUnits: 24,
      occupiedUnits: 22,
      monthlyRent: 45000,
      status: 'active',
      imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=800',
      amenities: ['amenity-1', 'amenity-2', 'amenity-3'],
      createdDate: '2025-01-15'
    },
    {
      id: 'prop-2',
      name: 'Pacific Breeze Condos',
      location: 'Coastal Avenue',
      address: '450 Ocean Boulevard, Coastal City, CA 90212',
      description: 'Serene oceanfront condomium building featuring state-of-the-art fitness center, co-working space, and private beach access.',
      ownerId: 'usr-owner-1',
      ownerName: 'Aarav Sharma',
      totalUnits: 16,
      occupiedUnits: 14,
      monthlyRent: 65000,
      status: 'active',
      imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
      amenities: ['amenity-4', 'amenity-5'],
      createdDate: '2025-02-01'
    },
    {
      id: 'prop-3',
      name: 'The Grand Oak Residences',
      location: 'Midtown Park',
      address: '88 Oakwood Drive, Midtown, CA 90215',
      description: 'Spacious multi-family residential neighborhood with lush courtyard gardens, pickleball court, and dedicated dog park.',
      ownerId: 'usr-owner-1',
      ownerName: 'Aarav Sharma',
      totalUnits: 30,
      occupiedUnits: 28,
      monthlyRent: 35000,
      status: 'active',
      imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
      amenities: ['amenity-6'],
      createdDate: '2025-03-10'
    }
  ];

  amenities: Amenity[] = [
    {
      id: 'amenity-1',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      name: 'Rooftop Infinity Pool & Cabanas',
      category: 'Recreation',
      capacity: 15,
      description: 'Heated rooftop pool with lounge chairs, private shade cabanas, and towel service.',
      openTime: '06:00',
      closeTime: '22:00',
      rules: ['No glass containers', 'Shower before entry', 'Children under 12 must be supervised'],
      imageUrl: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=80&w=600',
      status: 'available'
    },
    {
      id: 'amenity-2',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      name: '24/7 Fitness Center & Yoga Studio',
      category: 'Health',
      capacity: 20,
      description: 'Fully equipped cardio & weight training facility with dedicated yoga space and mirrors.',
      openTime: '05:00',
      closeTime: '23:00',
      rules: ['Wipe down equipment after use', 'Athletic attire required', 'Limit cardio machines to 45 mins during peak hours'],
      imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=600',
      status: 'available'
    },
    {
      id: 'amenity-3',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      name: 'Skyline Co-Working Lounge',
      category: 'Business',
      capacity: 10,
      description: 'High-speed fiber WiFi, private phone booths, wireless printing, and complimentary espresso bar.',
      openTime: '07:00',
      closeTime: '20:00',
      rules: ['Use headphones for calls', 'Clean workstation before leaving', 'Reservations required for conference pod'],
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600',
      status: 'available'
    },
    {
      id: 'amenity-4',
      propertyId: 'prop-2',
      propertyName: 'Pacific Breeze Condos',
      name: 'Oceanfront Garden BBQ & Pavilion',
      category: 'Social',
      capacity: 25,
      description: 'Dual stainless steel propane grills, outdoor seating dining tables, and ambient string lighting.',
      openTime: '10:00',
      closeTime: '21:00',
      rules: ['Clean grill grates after cooking', 'Extinguish all coals/turn off gas', 'Quiet hours start at 9:00 PM'],
      imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=600',
      status: 'available'
    },
    {
      id: 'amenity-5',
      propertyId: 'prop-2',
      propertyName: 'Pacific Breeze Condos',
      name: 'Private Resident Lounge & Billiards',
      category: 'Social',
      capacity: 12,
      description: 'Custom pool table, 85-inch Smart TV, wet bar, and leather lounge seating.',
      openTime: '11:00',
      closeTime: '23:00',
      rules: ['No food on the billiard felt', 'Return cue sticks to rack', 'Max 2 slots per week per resident'],
      imageUrl: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&q=80&w=600',
      status: 'available'
    },
    {
      id: 'amenity-6',
      propertyId: 'prop-3',
      propertyName: 'The Grand Oak Residences',
      name: 'Tennis & Pickleball Court',
      category: 'Sports',
      capacity: 4,
      description: 'Regulation size lighted court with tournament nets and court lights for evening play.',
      openTime: '07:00',
      closeTime: '21:00',
      rules: ['Non-marking court shoes only', 'Max 90 minute sessions', 'Turn off lights if last player'],
      imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&q=80&w=600',
      status: 'available'
    }
  ];

  maintenanceRequests: MaintenanceRequest[] = [
    {
      id: 'maint-101',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      unitNumber: 'Unit 302',
      tenantId: 'usr-tenant-1',
      tenantName: 'Nilesh Aditya',
      issueTitle: 'Water leak under kitchen sink',
      description: 'Continuous dripping pipe under the main kitchen sink cabinet. Water is starting to puddle on wood floor.',
      priority: 'High',
      category: 'Plumbing',
      status: 'In Progress',
      assignedStaffId: 'usr-staff-1',
      assignedStaffName: 'Vikram Singh',
      estimatedCost: 3500,
      imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=600',
      createdDate: new Date(Date.now() - 3600000 * 5).toISOString(),
      updatedDate: new Date(Date.now() - 3600000 * 2).toISOString(),
      timeline: [
        {
          id: 'tl-1',
          status: 'Pending',
          date: new Date(Date.now() - 3600000 * 5).toISOString(),
          note: 'Request created by tenant Nilesh Aditya.',
          updatedBy: 'Nilesh Aditya'
        },
        {
          id: 'tl-2',
          status: 'Assigned',
          date: new Date(Date.now() - 3600000 * 4).toISOString(),
          note: 'Assigned to Vikram Singh (HVAC & Plumbing specialist).',
          updatedBy: 'Aarav Sharma'
        },
        {
          id: 'tl-3',
          status: 'In Progress',
          date: new Date(Date.now() - 3600000 * 2).toISOString(),
          note: 'Staff arrived on site. Replacing worn P-trap gasket and checking seal.',
          updatedBy: 'Vikram Singh'
        }
      ]
    },
    {
      id: 'maint-102',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      unitNumber: 'Unit 410',
      tenantId: 'usr-tenant-2',
      tenantName: 'Priya Patel',
      issueTitle: 'HVAC Unit blowing warm air',
      description: 'Air conditioner is running but ambient temperature remains at 79°F. Filter was replaced last month.',
      priority: 'Urgent',
      category: 'HVAC',
      status: 'Assigned',
      assignedStaffId: 'usr-staff-1',
      assignedStaffName: 'Vikram Singh',
      estimatedCost: 8500,
      createdDate: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedDate: new Date(Date.now() - 3600000 * 1).toISOString(),
      timeline: [
        {
          id: 'tl-4',
          status: 'Pending',
          date: new Date(Date.now() - 3600000 * 2).toISOString(),
          note: 'Urgent request submitted.',
          updatedBy: 'Priya Patel'
        },
        {
          id: 'tl-5',
          status: 'Assigned',
          date: new Date(Date.now() - 3600000 * 1).toISOString(),
          note: 'Assigned to Vikram Singh. Scheduled for site visit today at 3:00 PM.',
          updatedBy: 'Aarav Sharma'
        }
      ]
    },
    {
      id: 'maint-103',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      unitNumber: 'Unit 302',
      tenantId: 'usr-tenant-1',
      tenantName: 'Nilesh Aditya',
      issueTitle: 'Balcony sliding door latch loose',
      description: 'The safety lock latch on the balcony door does not align smoothly when closing.',
      priority: 'Low',
      category: 'General',
      status: 'Completed',
      assignedStaffId: 'usr-staff-2',
      assignedStaffName: 'Rajesh Kumar',
      createdDate: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedDate: new Date(Date.now() - 86400000 * 1).toISOString(),
      resolutionNotes: 'Re-aligned door frame guide rail, tightened latch assembly, and lubricated sliding track.',
      resolutionDate: new Date(Date.now() - 86400000 * 1).toISOString(),
      timeline: [
        {
          id: 'tl-6',
          status: 'Pending',
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
          note: 'Request created.',
          updatedBy: 'Nilesh Aditya'
        },
        {
          id: 'tl-7',
          status: 'In Progress',
          date: new Date(Date.now() - 86400000 * 1.5).toISOString(),
          note: 'Rajesh inspecting latch mechanism.',
          updatedBy: 'Rajesh Kumar'
        },
        {
          id: 'tl-8',
          status: 'Completed',
          date: new Date(Date.now() - 86400000 * 1).toISOString(),
          note: 'Latch repaired and tested. Door locks securely.',
          updatedBy: 'Rajesh Kumar'
        }
      ]
    }
  ];

  bookings: AmenityBooking[] = [
    {
      id: 'book-201',
      amenityId: 'amenity-1',
      amenityName: 'Rooftop Infinity Pool & Cabanas',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      userId: 'usr-tenant-1',
      userName: 'Nilesh Aditya',
      userUnit: 'Unit 302',
      bookingDate: new Date().toISOString().split('T')[0], // Today
      startTime: '14:00',
      endTime: '16:00',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'book-202',
      amenityId: 'amenity-2',
      amenityName: '24/7 Fitness Center & Yoga Studio',
      propertyId: 'prop-1',
      propertyName: 'Sunset Heights Luxury Apartments',
      userId: 'usr-tenant-2',
      userName: 'Priya Patel',
      userUnit: 'Unit 410',
      bookingDate: new Date().toISOString().split('T')[0], // Today
      startTime: '17:00',
      endTime: '18:30',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 43200000).toISOString()
    }
  ];

  notifications: AppNotification[] = [
    {
      id: 'notif-1',
      userId: 'usr-tenant-1',
      title: 'Maintenance Update',
      message: 'Your maintenance request #maint-101 (Water leak) is now In Progress by Vikram Singh.',
      type: 'maintenance',
      read: false,
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      relatedId: 'maint-101'
    },
    {
      id: 'notif-2',
      userId: 'usr-tenant-1',
      title: 'Booking Confirmed',
      message: 'Your reservation for Rooftop Infinity Pool & Cabanas on today from 14:00 to 16:00 is confirmed.',
      type: 'booking',
      read: true,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      relatedId: 'book-201'
    },
    {
      id: 'notif-3',
      userId: 'usr-owner-1',
      title: 'New Maintenance Submitted',
      message: 'Priya Patel (Unit 410) submitted an Urgent HVAC maintenance request.',
      type: 'maintenance',
      read: false,
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      relatedId: 'maint-102'
    }
  ];

  activityLogs: ActivityLog[] = [
    {
      id: 'act-1',
      userId: 'usr-tenant-1',
      userName: 'Nilesh Aditya',
      role: 'tenant',
      action: 'Submitted Request',
      details: 'Created maintenance request #maint-101 for kitchen leak',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      id: 'act-2',
      userId: 'usr-owner-1',
      userName: 'Aarav Sharma',
      role: 'owner',
      action: 'Assigned Staff',
      details: 'Assigned Vikram Singh to request #maint-101',
      timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: 'act-3',
      userId: 'usr-staff-1',
      userName: 'Vikram Singh',
      role: 'staff',
      action: 'Updated Status',
      details: 'Changed status of #maint-101 to In Progress with inspection notes',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ];

  // System listeners for SSE broadcast events
  eventListeners: ((event: { type: string; payload: any }) => void)[] = [];

  subscribeEvents(listener: (event: { type: string; payload: any }) => void) {
    this.eventListeners.push(listener);
    return () => {
      this.eventListeners = this.eventListeners.filter(l => l !== listener);
    };
  }

  broadcast(type: string, payload: any) {
    this.eventListeners.forEach(listener => {
      try {
        listener({ type, payload });
      } catch (err) {
        console.error('Error broadcasting event:', err);
      }
    });
  }

  // --- LOG HELPER ---
  logActivity(userId: string, userName: string, role: any, action: string, details: string) {
    const log: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId,
      userName,
      role,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.activityLogs.unshift(log);
    this.broadcast('activity:logged', log);
  }

  // --- NOTIFICATION HELPER ---
  addNotification(userId: string, title: string, message: string, type: 'maintenance' | 'booking' | 'property' | 'system', relatedId?: string) {
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title,
      message,
      type,
      read: false,
      timestamp: new Date().toISOString(),
      relatedId
    };
    this.notifications.unshift(notif);
    this.broadcast('notification:new', notif);
    return notif;
  }

  // --- USERS ---
  getUsers() {
    return this.users;
  }

  getUserById(id: string) {
    return this.users.find(u => u.id === id);
  }

  getUserByEmail(email: string) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(userData: Omit<User, 'id'>) {
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`
    };
    this.users.push(newUser);
    this.logActivity(newUser.id, newUser.name, newUser.role, 'User Registered', `New ${newUser.role} user created: ${newUser.name}`);
    this.broadcast('user:created', newUser);
    return newUser;
  }

  // --- PROPERTIES ---
  getProperties() {
    return this.properties;
  }

  getPropertyById(id: string) {
    return this.properties.find(p => p.id === id);
  }

  createProperty(propData: Omit<Property, 'id' | 'createdDate'>, creator: User) {
    const newProp: Property = {
      ...propData,
      id: `prop-${Date.now()}`,
      createdDate: new Date().toISOString().split('T')[0]
    };
    this.properties.push(newProp);
    this.logActivity(creator.id, creator.name, creator.role, 'Added Property', `Created property ${newProp.name}`);
    this.broadcast('property:created', newProp);
    return newProp;
  }

  updateProperty(id: string, updates: Partial<Property>, updater: User) {
    const index = this.properties.findIndex(p => p.id === id);
    if (index === -1) return null;
    this.properties[index] = { ...this.properties[index], ...updates };
    this.logActivity(updater.id, updater.name, updater.role, 'Updated Property', `Updated property ${this.properties[index].name}`);
    this.broadcast('property:updated', this.properties[index]);
    return this.properties[index];
  }

  deleteProperty(id: string, deleter: User) {
    const index = this.properties.findIndex(p => p.id === id);
    if (index === -1) return false;
    const deleted = this.properties.splice(index, 1)[0];
    this.logActivity(deleter.id, deleter.name, deleter.role, 'Deleted Property', `Removed property ${deleted.name}`);
    this.broadcast('property:deleted', { id });
    return true;
  }

  assignTenantToProperty(propertyId: string, tenantId: string, unitNumber: string, operator: User) {
    const prop = this.getPropertyById(propertyId);
    const tenant = this.getUserById(tenantId);
    if (!prop || !tenant) return null;

    tenant.propertyId = propertyId;
    tenant.propertyName = prop.name;
    tenant.unitNumber = unitNumber;

    this.logActivity(operator.id, operator.name, operator.role, 'Assigned Tenant', `Assigned ${tenant.name} to ${prop.name} ${unitNumber}`);
    this.addNotification(tenant.id, 'Unit Assignment', `You have been assigned to ${prop.name}, ${unitNumber}`, 'property');
    this.broadcast('user:updated', tenant);
    return tenant;
  }

  // --- MAINTENANCE ---
  getMaintenanceRequests() {
    return this.maintenanceRequests;
  }

  getMaintenanceById(id: string) {
    return this.maintenanceRequests.find(m => m.id === id);
  }

  createMaintenanceRequest(data: {
    propertyId: string;
    unitNumber: string;
    issueTitle: string;
    description: string;
    priority: PriorityLevel;
    category: any;
    imageUrl?: string;
  }, tenant: User) {
    const prop = this.getPropertyById(data.propertyId);
    const newReq: MaintenanceRequest = {
      id: `maint-${Math.floor(100 + Math.random() * 900)}`,
      propertyId: data.propertyId,
      propertyName: prop ? prop.name : 'Unknown Property',
      unitNumber: data.unitNumber || tenant.unitNumber || 'Unit General',
      tenantId: tenant.id,
      tenantName: tenant.name,
      issueTitle: data.issueTitle,
      description: data.description,
      priority: data.priority,
      category: data.category,
      status: 'Pending',
      imageUrl: data.imageUrl,
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
      timeline: [
        {
          id: `tl-${Date.now()}`,
          status: 'Pending',
          date: new Date().toISOString(),
          note: `Request submitted by tenant ${tenant.name}. Priority: ${data.priority}.`,
          updatedBy: tenant.name
        }
      ]
    };

    this.maintenanceRequests.unshift(newReq);
    this.logActivity(tenant.id, tenant.name, tenant.role, 'Submitted Maintenance', `Created request #${newReq.id}: ${newReq.issueTitle}`);
    
    // Notify property owner & admins
    this.users.filter(u => u.role === 'owner' || u.role === 'admin').forEach(owner => {
      this.addNotification(
        owner.id,
        `New Maintenance (${newReq.priority})`,
        `${tenant.name} (${newReq.unitNumber}) submitted: "${newReq.issueTitle}"`,
        'maintenance',
        newReq.id
      );
    });

    this.broadcast('maintenance:created', newReq);
    return newReq;
  }

  assignStaffToMaintenance(requestId: string, staffId: string, operator: User) {
    const req = this.getMaintenanceById(requestId);
    const staff = this.getUserById(staffId);
    if (!req || !staff) return null;

    req.assignedStaffId = staff.id;
    req.assignedStaffName = staff.name;
    req.status = 'Assigned';
    req.updatedDate = new Date().toISOString();

    req.timeline.push({
      id: `tl-${Date.now()}`,
      status: 'Assigned',
      date: new Date().toISOString(),
      note: `Assigned to maintenance technician ${staff.name} (${staff.specialization || 'Staff'}).`,
      updatedBy: operator.name
    });

    this.logActivity(operator.id, operator.name, operator.role, 'Assigned Staff', `Assigned ${staff.name} to request #${req.id}`);
    
    // Notify staff and tenant
    this.addNotification(staff.id, 'Task Assigned', `You have been assigned maintenance task #${req.id}: ${req.issueTitle}`, 'maintenance', req.id);
    this.addNotification(req.tenantId, 'Maintenance Update', `Your request #${req.id} has been assigned to ${staff.name}.`, 'maintenance', req.id);

    this.broadcast('maintenance:updated', req);
    return req;
  }

  updateMaintenanceStatus(requestId: string, status: MaintenanceStatus, note?: string, resolutionNotes?: string, operator?: User) {
    const req = this.getMaintenanceById(requestId);
    if (!req) return null;

    req.status = status;
    req.updatedDate = new Date().toISOString();

    if (resolutionNotes) {
      req.resolutionNotes = resolutionNotes;
      req.resolutionDate = new Date().toISOString();
    }

    req.timeline.push({
      id: `tl-${Date.now()}`,
      status,
      date: new Date().toISOString(),
      note: note || `Status updated to ${status}. ${resolutionNotes ? 'Notes: ' + resolutionNotes : ''}`,
      updatedBy: operator ? operator.name : 'System'
    });

    const opName = operator ? operator.name : 'System';
    const opRole = operator ? operator.role : 'admin';

    this.logActivity(operator?.id || 'sys', opName, opRole, 'Updated Status', `Request #${req.id} status changed to ${status}`);
    
    // Notify tenant
    this.addNotification(
      req.tenantId,
      'Maintenance Status Updated',
      `Your request #${req.id} (${req.issueTitle}) is now ${status}.`,
      'maintenance',
      req.id
    );

    this.broadcast('maintenance:updated', req);
    return req;
  }

  deleteMaintenanceRequest(id: string, deleter: User) {
    const idx = this.maintenanceRequests.findIndex(m => m.id === id);
    if (idx === -1) return false;
    const removed = this.maintenanceRequests.splice(idx, 1)[0];
    this.logActivity(deleter.id, deleter.name, deleter.role, 'Deleted Request', `Removed request #${removed.id}`);
    this.broadcast('maintenance:deleted', { id });
    return true;
  }

  // --- AMENITIES & CONFLICT PREVENTION ---
  getAmenities() {
    return this.amenities;
  }

  getAmenityById(id: string) {
    return this.amenities.find(a => a.id === id);
  }

  createAmenity(amenityData: Omit<Amenity, 'id'>, creator: User) {
    const newAmenity: Amenity = {
      ...amenityData,
      id: `amenity-${Date.now()}`
    };
    this.amenities.push(newAmenity);
    this.logActivity(creator.id, creator.name, creator.role, 'Created Amenity', `Added amenity ${newAmenity.name}`);
    this.broadcast('amenity:created', newAmenity);
    return newAmenity;
  }

  updateAmenity(id: string, updates: Partial<Amenity>, updater: User) {
    const index = this.amenities.findIndex(a => a.id === id);
    if (index === -1) return null;
    this.amenities[index] = { ...this.amenities[index], ...updates };
    this.logActivity(updater.id, updater.name, updater.role, 'Updated Amenity', `Updated amenity ${this.amenities[index].name}`);
    this.broadcast('amenity:updated', this.amenities[index]);
    return this.amenities[index];
  }

  deleteAmenity(id: string, deleter: User) {
    const idx = this.amenities.findIndex(a => a.id === id);
    if (idx === -1) return false;
    const removed = this.amenities.splice(idx, 1)[0];
    this.logActivity(deleter.id, deleter.name, deleter.role, 'Deleted Amenity', `Removed amenity ${removed.name}`);
    this.broadcast('amenity:deleted', { id });
    return true;
  }

  getBookings() {
    return this.bookings;
  }

  // Conflict Prevention Engine: Check if requested date & time slot overlaps with existing non-cancelled booking for same amenity
  checkBookingConflict(amenityId: string, bookingDate: string, startTime: string, endTime: string, ignoreBookingId?: string) {
    const activeBookings = this.bookings.filter(b => 
      b.amenityId === amenityId &&
      b.bookingDate === bookingDate &&
      b.status !== 'cancelled' &&
      b.id !== ignoreBookingId
    );

    const convertToMinutes = (timeStr: string) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const newStart = convertToMinutes(startTime);
    const newEnd = convertToMinutes(endTime);

    if (newStart >= newEnd) {
      return { conflict: true, reason: 'End time must be later than start time.' };
    }

    // Find any overlapping time slot
    for (const booking of activeBookings) {
      const existingStart = convertToMinutes(booking.startTime);
      const existingEnd = convertToMinutes(booking.endTime);

      // Overlap condition: (StartA < EndB) && (EndA > StartB)
      if (newStart < existingEnd && newEnd > existingStart) {
        return {
          conflict: true,
          reason: `Slot overlaps with an existing booking (${booking.startTime} - ${booking.endTime}) by ${booking.userName}.`,
          overlappingBooking: booking
        };
      }
    }

    return { conflict: false };
  }

  createBooking(amenityId: string, bookingDate: string, startTime: string, endTime: string, user: User) {
    const amenity = this.getAmenityById(amenityId);
    if (!amenity) throw new Error('Amenity not found.');

    if (amenity.status !== 'available') {
      throw new Error(`Amenity is currently under ${amenity.status} and cannot be booked.`);
    }

    const conflictCheck = this.checkBookingConflict(amenityId, bookingDate, startTime, endTime);
    if (conflictCheck.conflict) {
      throw new Error(conflictCheck.reason || 'Requested time slot is not available.');
    }

    const newBooking: AmenityBooking = {
      id: `book-${Date.now()}`,
      amenityId: amenity.id,
      amenityName: amenity.name,
      propertyId: amenity.propertyId,
      propertyName: amenity.propertyName,
      userId: user.id,
      userName: user.name,
      userUnit: user.unitNumber,
      bookingDate,
      startTime,
      endTime,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    this.bookings.push(newBooking);
    this.logActivity(user.id, user.name, user.role, 'Booked Amenity', `Reserved ${amenity.name} for ${bookingDate} (${startTime}-${endTime})`);
    
    this.addNotification(
      user.id,
      'Booking Confirmed',
      `Your reservation for ${amenity.name} on ${bookingDate} (${startTime} - ${endTime}) is confirmed.`,
      'booking',
      newBooking.id
    );

    this.broadcast('booking:created', newBooking);
    return newBooking;
  }

  updateBookingStatus(bookingId: string, status: BookingStatus, operator: User) {
    const booking = this.bookings.find(b => b.id === bookingId);
    if (!booking) return null;

    booking.status = status;
    if (status === 'checked_in') {
      booking.checkedInAt = new Date().toISOString();
    } else if (status === 'completed') {
      booking.checkedOutAt = new Date().toISOString();
    }

    this.logActivity(operator.id, operator.name, operator.role, 'Updated Booking', `Booking #${booking.id} status changed to ${status}`);
    
    this.addNotification(
      booking.userId,
      'Booking Status Update',
      `Your booking for ${booking.amenityName} is now ${status.replace('_', ' ')}.`,
      'booking',
      booking.id
    );

    this.broadcast('booking:updated', booking);
    return booking;
  }

  cancelBooking(bookingId: string, operator: User) {
    const booking = this.bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    booking.status = 'cancelled';
    this.logActivity(operator.id, operator.name, operator.role, 'Cancelled Booking', `Cancelled booking for ${booking.amenityName} on ${booking.bookingDate}`);
    
    this.addNotification(
      booking.userId,
      'Booking Cancelled',
      `Your reservation for ${booking.amenityName} on ${booking.bookingDate} has been cancelled.`,
      'booking',
      booking.id
    );

    this.broadcast('booking:updated', booking);
    return true;
  }

  // --- NOTIFICATIONS & LOGS ---
  getNotifications(userId: string) {
    return this.notifications.filter(n => n.userId === userId);
  }

  markNotificationRead(id: string, userId: string) {
    const n = this.notifications.find(item => item.id === id && item.userId === userId);
    if (n) {
      n.read = true;
      return true;
    }
    return false;
  }

  markAllNotificationsRead(userId: string) {
    this.notifications.filter(n => n.userId === userId).forEach(n => n.read = true);
    return true;
  }

  getActivityLogs() {
    return this.activityLogs;
  }

  // --- REPORTS & METRICS ---
  getReportMetrics(): ReportMetrics {
    const totalProperties = this.properties.length;
    const totalTenants = this.users.filter(u => u.role === 'tenant').length;
    
    const totalCapacityUnits = this.properties.reduce((sum, p) => sum + p.totalUnits, 0);
    const occupiedUnits = this.properties.reduce((sum, p) => sum + p.occupiedUnits, 0);
    const occupancyRate = totalCapacityUnits > 0 ? Math.round((occupiedUnits / totalCapacityUnits) * 100) : 0;

    const totalMaintenanceRequests = this.maintenanceRequests.length;
    const pendingRequests = this.maintenanceRequests.filter(m => m.status === 'Pending').length;
    const inProgressRequests = this.maintenanceRequests.filter(m => m.status === 'In Progress' || m.status === 'Assigned').length;
    const completedRequests = this.maintenanceRequests.filter(m => m.status === 'Completed' || m.status === 'Closed').length;

    // Maintenance by category
    const maintenanceByCategory: Record<string, number> = {};
    this.maintenanceRequests.forEach(m => {
      maintenanceByCategory[m.category] = (maintenanceByCategory[m.category] || 0) + 1;
    });

    // Maintenance by priority
    const maintenanceByPriority: Record<string, number> = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
    this.maintenanceRequests.forEach(m => {
      maintenanceByPriority[m.priority] = (maintenanceByPriority[m.priority] || 0) + 1;
    });

    // Top Amenities Booked
    const amenityCounts: Record<string, number> = {};
    this.bookings.forEach(b => {
      amenityCounts[b.amenityName] = (amenityCounts[b.amenityName] || 0) + 1;
    });

    const topAmenitiesBooked = Object.entries(amenityCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Revenue & Costs calculation in INR (Rupees)
    const totalRevenueINR = this.properties.reduce((sum, p) => sum + (p.occupiedUnits * (p.monthlyRent || 45000)), 0);
    const maintenanceCostINR = this.maintenanceRequests.reduce((sum, m) => sum + (m.estimatedCost || 2500), 0);
    const netIncomeINR = totalRevenueINR - maintenanceCostINR;

    return {
      totalProperties,
      totalTenants,
      occupancyRate,
      totalMaintenanceRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      avgResolutionTimeHours: 4.2, // Simulated avg
      amenityBookingCount: this.bookings.length,
      totalRevenueINR,
      maintenanceCostINR,
      netIncomeINR,
      maintenanceByCategory,
      maintenanceByPriority,
      topAmenitiesBooked,
      recentActivities: this.activityLogs.slice(0, 10)
    };
  }
}

export const db = new MockDatabase();
