import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { MaintenanceRequest, Property, User, ReportMetrics } from '../../types.js';
import { formatINR } from '../../utils/formatters.js';
import { api } from '../../services/api.js';
import {
  Building2,
  Wrench,
  Users,
  TrendingUp,
  AlertTriangle,
  UserCheck,
  CheckCircle2,
  Calendar,
  Plus,
  ArrowUpRight,
  IndianRupee
} from 'lucide-react';

interface OwnerDashboardProps {
  onNavigateToTab: (tab: string) => void;
  onOpenCreateProperty: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  onNavigateToTab,
  onOpenCreateProperty,
}) => {
  const { currentUser } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [staffList, setStaffList] = useState<User[]>([]);
  const [reports, setReports] = useState<ReportMetrics | null>(null);
  const [selectedStaffMap, setSelectedStaffMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [props, reqs, staff, rep] = await Promise.all([
        api.getProperties(),
        api.getMaintenanceRequests(),
        api.getUsers('staff'),
        api.getReports()
      ]);
      setProperties(props);
      setRequests(reqs);
      setStaffList(staff);
      setReports(rep);
    } catch (err) {
      console.error('Failed to load owner data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignStaff = async (requestId: string) => {
    const staffId = selectedStaffMap[requestId];
    if (!staffId || !currentUser) return;
    try {
      await api.assignStaffToMaintenance(requestId, staffId, currentUser.id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const unassignedRequests = requests.filter(r => r.status === 'Pending' || !r.assignedStaffId);
  const urgentRequests = requests.filter(r => r.priority === 'Urgent' && r.status !== 'Completed' && r.status !== 'Closed');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 text-xs font-semibold mb-2 border border-blue-500/30">
            <Building2 className="w-3.5 h-3.5" />
            Property Owner & Manager Command Center
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Portfolio Operations Overview</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Real-time management of {properties.length} rental properties, tenant requests, and staff dispatch
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="owner-add-property-btn"
            onClick={onOpenCreateProperty}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add New Property
          </button>
        </div>
      </div>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Monthly Revenue (INR)</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatINR(reports?.totalRevenueINR || 2450000)}
            </h3>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <IndianRupee className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            Estimated Rent Inflow
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Occupancy Rate</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
              {reports ? `${reports.occupancyRate}%` : '92%'}
            </h3>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <Users className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            {properties.reduce((sum, p) => sum + p.occupiedUnits, 0)} of {properties.reduce((sum, p) => sum + p.totalUnits, 0)} units occupied
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Open Maintenance</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
              {unassignedRequests.length + requests.filter(r => r.status === 'In Progress').length}
            </h3>
            <span className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <Wrench className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2 font-semibold">
            {unassignedRequests.length} pending staff dispatch
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Amenity Bookings</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
              {reports ? reports.amenityBookingCount : 0}
            </h3>
            <span className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <Calendar className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-2 font-medium">
            Zero schedule conflicts
          </p>
        </div>
      </div>

      {/* Urgent / Unassigned Staff Action Section */}
      {unassignedRequests.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-sm">
            <AlertTriangle className="w-5 h-5" />
            <span>Action Required: {unassignedRequests.length} Maintenance Request(s) Awaiting Technician Assignment</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {unassignedRequests.map((req) => (
              <div key={req.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 flex flex-col justify-between gap-3 shadow-xs">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                      {req.priority} Priority
                    </span>
                    <span className="text-[10px] text-slate-400">{req.propertyName} • {req.unitNumber}</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-1">
                    #{req.id} • {req.issueTitle}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                    {req.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <select
                    id={`select-staff-${req.id}`}
                    value={selectedStaffMap[req.id] || ''}
                    onChange={(e) => setSelectedStaffMap({ ...selectedStaffMap, [req.id]: e.target.value })}
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
                  >
                    <option value="">-- Assign Technician --</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.specialization || 'General'})
                      </option>
                    ))}
                  </select>
                  <button
                    id={`dispatch-staff-btn-${req.id}`}
                    onClick={() => handleAssignStaff(req.id)}
                    disabled={!selectedStaffMap[req.id]}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1 shrink-0"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Assign
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Property Overview Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Managed Properties Overview
          </h3>
          <button
            onClick={() => onNavigateToTab('properties')}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1"
          >
            Manage Properties <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {properties.map((prop) => (
            <div
              key={prop.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between"
            >
              <img
                src={prop.imageUrl}
                alt={prop.name}
                className="w-full h-32 object-cover"
              />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {prop.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{prop.address}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Occupancy:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {prop.occupiedUnits} / {prop.totalUnits} Units ({Math.round((prop.occupiedUnits / prop.totalUnits) * 100)}%)
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
