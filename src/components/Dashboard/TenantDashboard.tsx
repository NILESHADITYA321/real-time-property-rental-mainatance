import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { MaintenanceRequest, AmenityBooking, Property } from '../../types.js';
import { api } from '../../services/api.js';
import {
  Wrench,
  Calendar,
  Building,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

interface TenantDashboardProps {
  onOpenCreateMaintenance: () => void;
  onNavigateToTab: (tab: string) => void;
}

export const TenantDashboard: React.FC<TenantDashboardProps> = ({
  onOpenCreateMaintenance,
  onNavigateToTab,
}) => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [bookings, setBookings] = useState<AmenityBooking[]>([]);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    loadData();
  }, [currentUser]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reqs, books, props] = await Promise.all([
        api.getMaintenanceRequests(currentUser?.id),
        api.getBookings(currentUser?.id),
        api.getProperties()
      ]);
      setRequests(reqs);
      setBookings(books);
      const userProp = props.find(p => p.id === currentUser?.propertyId) || props[0];
      setProperty(userProp);
    } catch (err) {
      console.error('Failed to load tenant dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (bookingId: string) => {
    if (!currentUser) return;
    try {
      await api.checkInBooking(bookingId, currentUser.id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const activeRequests = requests.filter(r => r.status !== 'Closed');
  const upcomingBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'checked_in');

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Urgent':
        return 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 border-red-200 dark:border-red-800';
      case 'High':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      case 'Medium':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400';
      case 'Assigned':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400';
      case 'In Progress':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400';
      case 'Completed':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-xs border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 text-xs font-semibold mb-2 border border-blue-500/30">
              <Building className="w-3.5 h-3.5" />
              Resident Portal • {currentUser?.unitNumber || 'Unit 302'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome Back, {currentUser?.name || 'Nilesh Aditya'}
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
              {property ? property.name : 'Sunset Heights Luxury Apartments'} • {property ? property.location : 'Downtown District'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="tenant-dashboard-new-maintenance-btn"
              onClick={onOpenCreateMaintenance}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" />
              Report Issue
            </button>
            <button
              id="tenant-dashboard-book-amenity-btn"
              onClick={() => onNavigateToTab('amenities')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg border border-slate-700 transition-colors flex items-center gap-2 shrink-0"
            >
              <Calendar className="w-4 h-4" />
              Book Amenity
            </button>
          </div>
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Active Requests</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{activeRequests.length}</h3>
            <span className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <Wrench className="w-5 h-5" />
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Upcoming Bookings</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{upcomingBookings.length}</h3>
            <span className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Calendar className="w-5 h-5" />
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Residency & Rent</p>
          <div className="flex items-baseline justify-between">
            <div>
              <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400">Lease Active</h3>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">₹45,000 / month (Paid)</p>
            </div>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <Building className="w-5 h-5" />
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Maintenance Requests */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
              <Wrench className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              My Maintenance Requests
            </h3>
            <button
              id="tenant-view-all-maintenance"
              onClick={() => onNavigateToTab('maintenance')}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {requests.length === 0 ? (
            <div className="text-center py-8 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Wrench className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs">No maintenance issues reported</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 3).map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(req.priority)}`}>
                        {req.priority} Priority
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-1">
                        #{req.id} • {req.issueTitle}
                      </h4>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${getStatusBadge(req.status)}`}>
                      {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {req.description}
                  </p>

                  {/* Status Progress Step Tracker */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mb-1">
                      <span className={req.status === 'Pending' ? 'text-amber-600 font-bold' : ''}>Pending</span>
                      <span className={req.status === 'Assigned' ? 'text-blue-600 font-bold' : ''}>Assigned</span>
                      <span className={req.status === 'In Progress' ? 'text-indigo-600 font-bold' : ''}>In Progress</span>
                      <span className={req.status === 'Completed' ? 'text-emerald-600 font-bold' : ''}>Completed</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
                      <div
                        className={`h-full transition-all duration-300 ${
                          req.status === 'Pending'
                            ? 'w-1/4 bg-amber-500'
                            : req.status === 'Assigned'
                            ? 'w-2/4 bg-blue-500'
                            : req.status === 'In Progress'
                            ? 'w-3/4 bg-indigo-500'
                            : 'w-full bg-emerald-500'
                        }`}
                      />
                    </div>
                    {req.assignedStaffName && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-indigo-500" />
                        Technician Assigned: <span className="font-semibold text-slate-700 dark:text-slate-200">{req.assignedStaffName}</span>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Amenity Reservations */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Amenity Bookings
            </h3>
            <button
              id="tenant-view-all-amenities"
              onClick={() => onNavigateToTab('amenities')}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1"
            >
              Book Slot <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center py-8 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs">No active reservations</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {booking.bookingDate}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-1 truncate">
                      {booking.amenityName}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {booking.startTime} - {booking.endTime}
                    </p>
                  </div>

                  <div>
                    {booking.status === 'confirmed' && (
                      <button
                        id={`checkin-btn-${booking.id}`}
                        onClick={() => handleCheckIn(booking.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1 shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Check In
                      </button>
                    )}
                    {booking.status === 'checked_in' && (
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-lg border border-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Checked In
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
