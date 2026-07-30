import {
  User,
  Property,
  MaintenanceRequest,
  Amenity,
  AmenityBooking,
  AppNotification,
  ReportMetrics,
  PriorityLevel,
  MaintenanceCategory,
  MaintenanceStatus,
  BookingStatus
} from '../types.js';

const getHeaders = (userId?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (userId) {
    headers['Authorization'] = `Bearer ${userId}`;
  }
  return headers;
};

export const api = {
  // AUTH
  async login(email?: string, role?: string): Promise<{ token: string; user: User }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, role }),
    });
    if (!res.ok) throw new Error('Failed to login');
    return res.json();
  },

  async register(data: Partial<User>): Promise<{ token: string; user: User }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to register');
    }
    return res.json();
  },

  async getMe(userId: string): Promise<User> {
    const res = await fetch('/api/auth/me', {
      headers: getHeaders(userId),
    });
    if (!res.ok) throw new Error('Failed to fetch user profile');
    const data = await res.json();
    return data.user;
  },

  // USERS
  async getUsers(role?: string): Promise<User[]> {
    const url = role ? `/api/users?role=${role}` : '/api/users';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  // PROPERTIES
  async getProperties(): Promise<Property[]> {
    const res = await fetch('/api/properties');
    if (!res.ok) throw new Error('Failed to fetch properties');
    return res.json();
  },

  async createProperty(data: Partial<Property>, userId: string): Promise<Property> {
    const res = await fetch('/api/properties', {
      method: 'POST',
      headers: getHeaders(userId),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create property');
    }
    return res.json();
  },

  async updateProperty(id: string, updates: Partial<Property>, userId: string): Promise<Property> {
    const res = await fetch(`/api/properties/${id}`, {
      method: 'PUT',
      headers: getHeaders(userId),
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update property');
    return res.json();
  },

  async deleteProperty(id: string, userId: string): Promise<boolean> {
    const res = await fetch(`/api/properties/${id}`, {
      method: 'DELETE',
      headers: getHeaders(userId),
    });
    return res.ok;
  },

  async assignTenant(propertyId: string, tenantId: string, unitNumber: string, userId: string): Promise<User> {
    const res = await fetch(`/api/properties/${propertyId}/assign-tenant`, {
      method: 'POST',
      headers: getHeaders(userId),
      body: JSON.stringify({ tenantId, unitNumber }),
    });
    if (!res.ok) throw new Error('Failed to assign tenant');
    return res.json();
  },

  // MAINTENANCE
  async getMaintenanceRequests(userId?: string): Promise<MaintenanceRequest[]> {
    const res = await fetch('/api/maintenance', {
      headers: getHeaders(userId),
    });
    if (!res.ok) throw new Error('Failed to fetch maintenance requests');
    return res.json();
  },

  async createMaintenanceRequest(data: {
    propertyId: string;
    unitNumber?: string;
    issueTitle: string;
    description: string;
    priority: PriorityLevel;
    category: MaintenanceCategory;
    imageUrl?: string;
  }, userId: string): Promise<MaintenanceRequest> {
    const res = await fetch('/api/maintenance', {
      method: 'POST',
      headers: getHeaders(userId),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit request');
    }
    return res.json();
  },

  async assignStaffToMaintenance(requestId: string, staffId: string, userId: string): Promise<MaintenanceRequest> {
    const res = await fetch(`/api/maintenance/${requestId}/assign`, {
      method: 'PUT',
      headers: getHeaders(userId),
      body: JSON.stringify({ staffId }),
    });
    if (!res.ok) throw new Error('Failed to assign staff');
    return res.json();
  },

  async updateMaintenanceStatus(requestId: string, status: MaintenanceStatus, note?: string, resolutionNotes?: string, userId?: string): Promise<MaintenanceRequest> {
    const res = await fetch(`/api/maintenance/${requestId}/status`, {
      method: 'PUT',
      headers: getHeaders(userId),
      body: JSON.stringify({ status, note, resolutionNotes }),
    });
    if (!res.ok) throw new Error('Failed to update request status');
    return res.json();
  },

  async deleteMaintenanceRequest(id: string, userId: string): Promise<boolean> {
    const res = await fetch(`/api/maintenance/${id}`, {
      method: 'DELETE',
      headers: getHeaders(userId),
    });
    return res.ok;
  },

  // AMENITIES
  async getAmenities(): Promise<Amenity[]> {
    const res = await fetch('/api/amenities');
    if (!res.ok) throw new Error('Failed to fetch amenities');
    return res.json();
  },

  async createAmenity(data: Partial<Amenity>, userId: string): Promise<Amenity> {
    const res = await fetch('/api/amenities', {
      method: 'POST',
      headers: getHeaders(userId),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create amenity');
    return res.json();
  },

  async updateAmenity(id: string, updates: Partial<Amenity>, userId: string): Promise<Amenity> {
    const res = await fetch(`/api/amenities/${id}`, {
      method: 'PUT',
      headers: getHeaders(userId),
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update amenity');
    return res.json();
  },

  async deleteAmenity(id: string, userId: string): Promise<boolean> {
    const res = await fetch(`/api/amenities/${id}`, {
      method: 'DELETE',
      headers: getHeaders(userId),
    });
    return res.ok;
  },

  // BOOKINGS
  async getBookings(userId?: string): Promise<AmenityBooking[]> {
    const res = await fetch('/api/bookings', {
      headers: getHeaders(userId),
    });
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return res.json();
  },

  async checkConflict(amenityId: string, bookingDate: string, startTime: string, endTime: string, ignoreBookingId?: string): Promise<{ conflict: boolean; reason?: string; overlappingBooking?: AmenityBooking }> {
    const res = await fetch('/api/bookings/check-conflict', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ amenityId, bookingDate, startTime, endTime, ignoreBookingId }),
    });
    if (!res.ok) throw new Error('Failed to check conflict');
    return res.json();
  },

  async createBooking(data: {
    amenityId: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
  }, userId: string): Promise<AmenityBooking> {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: getHeaders(userId),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create booking');
    }
    return res.json();
  },

  async checkInBooking(id: string, userId: string): Promise<AmenityBooking> {
    const res = await fetch(`/api/bookings/${id}/checkin`, {
      method: 'POST',
      headers: getHeaders(userId),
    });
    if (!res.ok) throw new Error('Failed to check in');
    return res.json();
  },

  async checkOutBooking(id: string, userId: string): Promise<AmenityBooking> {
    const res = await fetch(`/api/bookings/${id}/checkout`, {
      method: 'POST',
      headers: getHeaders(userId),
    });
    if (!res.ok) throw new Error('Failed to check out');
    return res.json();
  },

  async cancelBooking(id: string, userId: string): Promise<boolean> {
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(userId),
    });
    return res.ok;
  },

  // NOTIFICATIONS
  async getNotifications(userId: string): Promise<AppNotification[]> {
    const res = await fetch('/api/notifications', {
      headers: getHeaders(userId),
    });
    if (!res.ok) return [];
    return res.json();
  },

  async markAllNotificationsRead(userId: string): Promise<boolean> {
    const res = await fetch('/api/notifications/read-all', {
      method: 'PUT',
      headers: getHeaders(userId),
    });
    return res.ok;
  },

  async markNotificationRead(id: string, userId: string): Promise<boolean> {
    const res = await fetch(`/api/notifications/${id}/read`, {
      method: 'PUT',
      headers: getHeaders(userId),
    });
    return res.ok;
  },

  // REPORTS
  async getReports(): Promise<ReportMetrics> {
    const res = await fetch('/api/reports');
    if (!res.ok) throw new Error('Failed to fetch report metrics');
    return res.json();
  },

  // REAL-TIME SSE SUBSCRIBER
  subscribeEvents(onEvent: (event: { type: string; payload: any }) => void) {
    const eventSource = new EventSource('/api/events');
    eventSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        onEvent(data);
      } catch (err) {
        console.error('Failed to parse SSE event:', err);
      }
    };
    return () => {
      eventSource.close();
    };
  }
};
