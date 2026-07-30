import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { MaintenanceRequest, MaintenanceStatus, PriorityLevel, MaintenanceCategory } from '../../types.js';
import { api } from '../../services/api.js';
import { CreateMaintenanceModal } from './CreateMaintenanceModal.js';
import { MaintenanceDetailModal } from './MaintenanceDetailModal.js';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Kanban,
  ListFilter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  UserCheck
} from 'lucide-react';

export const MaintenanceHub: React.FC = () => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser?.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getMaintenanceRequests(currentUser?.id);
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.issueTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.unitNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = selectedPriority === 'all' || r.priority === selectedPriority;
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    return matchesSearch && matchesPriority && matchesCategory;
  });

  const kanbanColumns: MaintenanceStatus[] = ['Pending', 'Assigned', 'In Progress', 'Completed', 'Closed'];

  const getPriorityBadge = (p: PriorityLevel) => {
    switch (p) {
      case 'Urgent':
        return 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-300';
      case 'High':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border-orange-300';
      case 'Medium':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Wrench className="w-6 h-6 text-amber-500" />
            Maintenance Operations Hub
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time work order tracking, staff dispatch, and resolution logs
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ListFilter className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Kanban className="w-4 h-4" />
              Board
            </button>
          </div>

          <button
            id="maintenance-hub-create-btn"
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Request
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, title, unit number or description..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5" />
            Priority:
          </div>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
            <option value="HVAC">HVAC</option>
            <option value="Appliance">Appliance</option>
            <option value="Structural">Structural</option>
            <option value="General">General</option>
          </select>
        </div>
      </div>

      {/* Main View Display */}
      {viewMode === 'list' ? (
        <div className="space-y-3">
          {filteredRequests.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
              <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-2 opacity-50" />
              <p className="text-sm text-slate-500 font-medium">No maintenance requests match filters</p>
            </div>
          ) : (
            filteredRequests.map((req) => (
              <div
                key={req.id}
                onClick={() => {
                  setSelectedRequest(req);
                  setIsDetailOpen(true);
                }}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-500 dark:hover:border-indigo-500 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0 font-bold text-xs">
                    #{req.id}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getPriorityBadge(req.priority)}`}>
                        {req.priority}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {req.category}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {req.propertyName} • <strong className="text-slate-700 dark:text-slate-200">{req.unitNumber}</strong>
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-slate-900 dark:text-slate-100 truncate">
                      {req.issueTitle}
                    </h4>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {req.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
                  {req.assignedStaffName && (
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] text-slate-400 font-medium">Technician</p>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{req.assignedStaffName}</p>
                    </div>
                  )}

                  <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    req.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : req.status === 'In Progress'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {req.status}
                  </span>

                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {kanbanColumns.map((colStatus) => {
            const colRequests = filteredRequests.filter((r) => r.status === colStatus);
            return (
              <div key={colStatus} className="bg-slate-100/80 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 min-w-[220px] flex flex-col space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {colStatus}
                  </h4>
                  <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-bold flex items-center justify-center">
                    {colRequests.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[600px]">
                  {colRequests.map((req) => (
                    <div
                      key={req.id}
                      onClick={() => {
                        setSelectedRequest(req);
                        setIsDetailOpen(true);
                      }}
                      className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-500 cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(req.priority)}`}>
                          {req.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">#{req.id}</span>
                      </div>

                      <h5 className="font-bold text-xs text-slate-900 dark:text-slate-100 line-clamp-2">
                        {req.issueTitle}
                      </h5>

                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {req.unitNumber} • {req.tenantName}
                      </p>

                      {req.assignedStaffName && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
                          <span>Assigned:</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{req.assignedStaffName}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Maintenance Modal */}
      <CreateMaintenanceModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={loadData}
      />

      {/* Detail & History Drawer Modal */}
      <MaintenanceDetailModal
        request={selectedRequest}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedRequest(null);
        }}
        onRefresh={loadData}
      />
    </div>
  );
};
