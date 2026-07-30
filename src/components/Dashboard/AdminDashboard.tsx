import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { User, ActivityLog, ReportMetrics } from '../../types.js';
import { api } from '../../services/api.js';
import {
  Shield,
  Users,
  Building,
  Wrench,
  Calendar,
  Activity,
  CheckCircle2,
  Clock,
  UserPlus
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigateToTab: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateToTab }) => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<ReportMetrics | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [uList, rep] = await Promise.all([
        api.getUsers(),
        api.getReports()
      ]);
      setUsers(uList);
      setReports(rep);
      if (rep.recentActivities) {
        setLogs(rep.recentActivities);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 text-xs font-semibold mb-2 border border-blue-500/30">
            <Shield className="w-3.5 h-3.5" />
            System Administrator Control Panel
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Platform Health & Governance</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            System monitoring, audit logs, and user access management
          </p>
        </div>

        <button
          onClick={() => onNavigateToTab('users')}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-2 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Manage System Users
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Registered System Users</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{users.length}</h3>
            <span className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Users className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            {users.filter(u => u.role === 'tenant').length} Tenants • {users.filter(u => u.role === 'staff').length} Staff
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Active Properties</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{reports?.totalProperties || 3}</h3>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <Building className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-2">Occupancy: {reports?.occupancyRate || 90}%</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Maintenance Workload</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{reports?.totalMaintenanceRequests || 0}</h3>
            <span className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <Wrench className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-2">{reports?.pendingRequests || 0} pending dispatch</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Amenity Bookings</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{reports?.amenityBookingCount || 0}</h3>
            <span className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <Calendar className="w-5 h-5" />
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-2">Active reservations</p>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-600" />
            System Audit & Activity Stream
          </h3>
          <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Live Logging Active
          </span>
        </div>

        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2 py-0.5 rounded font-bold uppercase text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {log.role}
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{log.userName}</span>
                <span className="text-slate-500">• {log.action}:</span>
                <span className="text-slate-700 dark:text-slate-300 truncate">{log.details}</span>
              </div>
              <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
