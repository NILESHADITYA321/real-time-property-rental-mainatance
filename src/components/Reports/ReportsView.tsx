import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { MaintenanceRequest, Property, ReportMetrics } from '../../types.js';
import { formatINR } from '../../utils/formatters.js';
import { generateFinancialStatementPDF } from '../../utils/pdfReport.js';
import { api } from '../../services/api.js';
import {
  BarChart3,
  Download,
  Printer,
  PieChart as PieIcon,
  Building2,
  TrendingUp,
  FileDown,
  IndianRupee,
  Loader2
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
  ResponsiveContainer
} from 'recharts';

export const ReportsView: React.FC = () => {
  const { currentUser } = useAuth();
  const [reports, setReports] = useState<ReportMetrics | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);

  useEffect(() => {
    Promise.all([
      api.getReports(),
      api.getProperties(),
      api.getMaintenanceRequests(),
    ])
      .then(([reportData, propertyData, maintenanceData]) => {
        setReports(reportData);
        setProperties(propertyData);
        setMaintenanceRequests(maintenanceData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleExportPDF = () => {
    if (!reports) return;
    setExportingPdf(true);
    try {
      generateFinancialStatementPDF({
        reports,
        properties,
        maintenanceRequests,
        currentUser,
      });
    } catch (err) {
      console.error('Failed to generate PDF report:', err);
    } finally {
      setTimeout(() => setExportingPdf(false), 300);
    }
  };

  const handleExportCSV = () => {
    if (!reports) return;
    const csvRows = [
      ['Metric', 'Value'],
      ['Total Properties', reports.totalProperties],
      ['Total Tenants', reports.totalTenants],
      ['Occupancy Rate', `${reports.occupancyRate}%`],
      ['Monthly Gross Rent Revenue (INR)', reports.totalRevenueINR ?? 0],
      ['Maintenance & Outflow Estimate (INR)', reports.maintenanceCostINR ?? 0],
      ['Net Monthly Income (INR)', reports.netIncomeINR ?? 0],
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

  const totalUnitsAll = properties.reduce((sum, p) => sum + p.totalUnits, 0);
  const occupiedUnitsAll = properties.reduce((sum, p) => sum + p.occupiedUnits, 0);
  const totalMonthlyRent =
    properties.length > 0
      ? properties.reduce((sum, p) => sum + p.occupiedUnits * (p.monthlyRent ?? 45000), 0)
      : reports.totalRevenueINR ?? 0;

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
            Data-driven insights on financial statements, rental income, maintenance response times, and occupancy
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="export-pdf-btn"
            onClick={handleExportPDF}
            disabled={exportingPdf}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-1.5"
          >
            {exportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4" />
            )}
            {exportingPdf ? 'Generating PDF...' : 'Export PDF Report'}
          </button>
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
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Financial Statement Section in INR */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Financial Statement & Portfolio Yield (INR ₹)</h3>
              <p className="text-xs text-slate-400">All property rents, maintenance estimates, and net yields in Indian Rupees</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 bg-emerald-500/10 text-emerald-300 rounded-full border border-emerald-500/20">
              INR Currency Enabled
            </span>
            <button
              id="financial-card-export-pdf-btn"
              onClick={handleExportPDF}
              disabled={exportingPdf}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-lg border border-white/15 transition-colors flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-300" />
              Download PDF Statement
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
            <span className="text-xs text-slate-400 font-medium">Monthly Gross Rent Revenue</span>
            <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">
              {formatINR(reports.totalRevenueINR ?? totalMonthlyRent)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">
              Annualized: {formatINR((reports.totalRevenueINR ?? totalMonthlyRent) * 12)}
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
            <span className="text-xs text-slate-400 font-medium">Maintenance & Outflow Estimate</span>
            <h4 className="text-2xl font-extrabold text-amber-400 mt-1">
              {formatINR(reports.maintenanceCostINR ?? 0)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">Total estimated repairs & operational costs</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
            <span className="text-xs text-slate-400 font-medium">Net Monthly Income</span>
            <h4 className="text-2xl font-extrabold text-indigo-300 mt-1">
              {formatINR(reports.netIncomeINR ?? 0)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">
              Annualized NOI: {formatINR((reports.netIncomeINR ?? 0) * 12)}
            </p>
          </div>
        </div>
      </div>

      {/* Rental Income Summary Table */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Rental Income Summary by Property
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Property-level occupancy, monthly unit rent, and annualized rental income breakdown included in the PDF statement
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {properties.length} Active Properties
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 pr-4 font-semibold">Property</th>
                <th className="py-2.5 px-3 font-semibold">Location</th>
                <th className="py-2.5 px-3 font-semibold text-center">Units (Occ/Total)</th>
                <th className="py-2.5 px-3 font-semibold text-center">Occupancy</th>
                <th className="py-2.5 px-3 font-semibold text-right">Rent / Unit</th>
                <th className="py-2.5 px-3 font-semibold text-right">Monthly Income</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Annual Projection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {properties.map((prop) => {
                const rentPerUnit = prop.monthlyRent ?? 45000;
                const monthlyIncome = prop.occupiedUnits * rentPerUnit;
                const occPct = prop.totalUnits > 0 ? Math.round((prop.occupiedUnits / prop.totalUnits) * 100) : 0;
                return (
                  <tr key={prop.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-slate-100">
                      {prop.name}
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{prop.location}</td>
                    <td className="py-3 px-3 text-center font-medium text-slate-700 dark:text-slate-300">
                      {prop.occupiedUnits} / {prop.totalUnits}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-semibold">
                        {occPct}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 dark:text-slate-300">
                      {formatINR(rentPerUnit)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-slate-100">
                      {formatINR(monthlyIncome)}
                    </td>
                    <td className="py-3 pl-3 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                      {formatINR(monthlyIncome * 12)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 font-bold text-slate-900 dark:text-slate-100">
                <td className="py-3 pr-4" colSpan={2}>
                  Portfolio Total
                </td>
                <td className="py-3 px-3 text-center">
                  {occupiedUnitsAll} / {totalUnitsAll}
                </td>
                <td className="py-3 px-3 text-center text-emerald-700 dark:text-emerald-400">
                  {reports.occupancyRate}%
                </td>
                <td className="py-3 px-3 text-right text-slate-400">—</td>
                <td className="py-3 px-3 text-right text-emerald-700 dark:text-emerald-400">
                  {formatINR(totalMonthlyRent)}
                </td>
                <td className="py-3 pl-3 text-right text-indigo-700 dark:text-indigo-300">
                  {formatINR(totalMonthlyRent * 12)}
                </td>
              </tr>
            </tfoot>
          </table>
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
                  label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                >
                  {categoryChartData.map((_, index) => (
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
