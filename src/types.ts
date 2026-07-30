export type UserRole = 'tenant' | 'owner' | 'staff' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  propertyId?: string;
  propertyName?: string;
  unitNumber?: string;
  avatarUrl?: string;
  specialization?: string; // For staff (e.g. HVAC, Plumbing, Electrical)
}

export type PropertyStatus = 'active' | 'maintenance' | 'inactive';

export interface Property {
  id: string;
  name: string;
  location: string;
  address: string;
  description: string;
  ownerId: string;
  ownerName: string;
  totalUnits: number;
  occupiedUnits: number;
  monthlyRent?: number; // Monthly rent in INR (₹)
  status: PropertyStatus;
  imageUrl: string;
  amenities: string[]; // Amenity IDs
  createdDate: string;
}

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Urgent';

export type MaintenanceStatus = 'Pending' | 'Assigned' | 'In Progress' | 'Completed' | 'Closed';

export type MaintenanceCategory = 'Plumbing' | 'Electrical' | 'HVAC' | 'Appliance' | 'Structural' | 'General';

export interface MaintenanceTimelineItem {
  id: string;
  status: MaintenanceStatus;
  date: string;
  note?: string;
  updatedBy: string;
}

export interface MaintenanceRequest {
  id: string;
  propertyId: string;
  propertyName: string;
  unitNumber: string;
  tenantId: string;
  tenantName: string;
  issueTitle: string;
  description: string;
  priority: PriorityLevel;
  category: MaintenanceCategory;
  status: MaintenanceStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  imageUrl?: string;
  createdDate: string;
  updatedDate: string;
  resolutionNotes?: string;
  resolutionDate?: string;
  estimatedCost?: number; // Cost in INR (₹)
  timeline: MaintenanceTimelineItem[];
}

export interface Amenity {
  id: string;
  propertyId: string;
  propertyName: string;
  name: string;
  category: string;
  capacity: number;
  description: string;
  openTime: string; // e.g. "06:00"
  closeTime: string; // e.g. "22:00"
  rules: string[];
  imageUrl: string;
  bookingFee?: number; // Booking fee in INR (₹)
  status: 'available' | 'maintenance' | 'closed';
}

export type BookingStatus = 'confirmed' | 'checked_in' | 'completed' | 'cancelled';

export interface AmenityBooking {
  id: string;
  amenityId: string;
  amenityName: string;
  propertyId: string;
  propertyName: string;
  userId: string;
  userName: string;
  userUnit?: string;
  bookingDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: BookingStatus;
  createdAt: string;
  checkedInAt?: string;
  checkedOutAt?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'maintenance' | 'booking' | 'property' | 'system';
  read: boolean;
  timestamp: string;
  relatedId?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface ReportMetrics {
  totalProperties: number;
  totalTenants: number;
  occupancyRate: number;
  totalMaintenanceRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  completedRequests: number;
  avgResolutionTimeHours: number;
  amenityBookingCount: number;
  totalRevenueINR?: number;
  maintenanceCostINR?: number;
  netIncomeINR?: number;
  maintenanceByCategory: Record<string, number>;
  maintenanceByPriority: Record<string, number>;
  topAmenitiesBooked: { name: string; count: number }[];
  recentActivities: ActivityLog[];
}
