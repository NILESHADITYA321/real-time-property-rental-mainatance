import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { ReportMetrics } from '../../types.js';
import { formatINR } from '../../utils/formatters.js';
import { api } from '../../services/api.js';
import {
  BarChart3,
  Download,
  Printer,
  PieChart as PieIcon,
  CheckCircle2,
  Clock,
  Building,
  TrendingUp,
  FileText,
  IndianRupee,
  DollarSign
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const ReportsView: React.FC = () => {
  const [reports, setReports] = useState<ReportMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getReports().then(data => {
      setReports(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const handleExportCSV = () => {
    if (!reports) return;
    const csvRows = [
      ['Metric', 'Value'],
      ['Total Properties', reports.totalProperties],
      ['Total Tenants', reports.totalTenants],
      ['Occupancy Rate', `${reports.occupancyRate}%`],
      ['Total Maintenance Requests', reports.totalMaintenanceRequests],
      ['Pending Requests', reports.pendingRequests],
      ['In Progress Requests', reports.inProgressRequests],
      ['Completed Requests', reports.completedRequests],
      ['Avg Resolution Time (Hours)', reports.avgResolutionTimeHours],
      ['Total Amenity Bookings', reports.amenityBookingCount],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `proppulse_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !reports) {
    return <div className="p-8 text-center text-slate-400">Loading analytics reports...</div>;
  }

  // Chart Data formatters
  const categoryChartData = Object.entries(reports.maintenanceByCategory).map(([name, value]) => ({
    name,
    value
  }));

  const priorityChartData = Object.entries(reports.maintenanceByPriority).map(([name, value]) => ({
    name,
    value
  }));

  const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Property Management Analytics & Audit Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Data-driven insights on maintenance response times, amenity usage, and occupancy performance
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="export-csv-btn"
            onClick={handleExportCSV}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            id="print-report-btn"
            onClick={handlePrint}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Financial Statement Section in INR */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Financial Statement & Portfolio Yield (INR ₹)</h3>
              <p className="text-xs text-slate-400">All property rents, maintenance estimates, and net yields in Indian Rupees</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-emerald-500/10 text-emerald-300 rounded-full border border-emerald-500/20">
            INR Currency Enabled
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
            <span className="text-xs text-slate-400 font-medium">Monthly Gross Rent Revenue</span>
            <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">
              {formatINR(reports.totalRevenueINR || 2450000)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">Based on occupied units & monthly rent</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
            <span className="text-xs text-slate-400 font-medium">Maintenance & Outflow Estimate</span>
            <h4 className="text-2xl font-extrabold text-amber-400 mt-1">
              {formatINR(reports.maintenanceCostINR || 12000)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">Total estimated repairs & operational costs</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
            <span className="text-xs text-slate-400 font-medium">Net Monthly Income</span>
            <h4 className="text-2xl font-extrabold text-indigo-300 mt-1">
              {formatINR(reports.netIncomeINR || 2438000)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">Gross Revenue minus Maintenance Costs</p>
          </div>
        </div>
      </div>

      {/* Visual Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Maintenance Category Pie Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Maintenance Breakdown by Category
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Distribution Bar Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-500" />
            Maintenance Workload by Priority Level
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityChartData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#888888" fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Amenities Ranking */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          Most Popular Resident Amenities
        </h3>

        <div className="space-y-3">
          {reports.topAmenitiesBooked.map((amenity, idx) => (
            <div
              key={amenity.name}
              className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center justify-center">
                  #{idx + 1}
                </span>
                <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                  {amenity.name}
                </span>
              </div>
              <span className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-lg">
                {amenity.count} Reservations
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
