import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { MaintenanceRequest, MaintenanceStatus } from '../../types.js';
import { api } from '../../services/api.js';
import {
  Wrench,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  MapPin,
  Sparkles,
  ClipboardList
} from 'lucide-react';

export const StaffDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [resolutionNotesMap, setResolutionNotesMap] = useState<Record<string, string>>({});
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

  const handleUpdateStatus = async (requestId: string, status: MaintenanceStatus) => {
    if (!currentUser) return;
    const note = resolutionNotesMap[requestId];
    try {
      await api.updateMaintenanceStatus(requestId, status, undefined, note, currentUser);
      loadData();
      setResolutionNotesMap({ ...resolutionNotesMap, [requestId]: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const myAssignedTasks = requests.filter(r => r.assignedStaffId === currentUser?.id || r.status === 'Assigned' || r.status === 'In Progress');
  const completedTasks = requests.filter(r => (r.assignedStaffId === currentUser?.id) && (r.status === 'Completed' || r.status === 'Closed'));

  return (
    <div className="space-y-6">
      {/* Staff Welcome Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 text-xs font-semibold mb-2 border border-blue-500/30">
            <Wrench className="w-3.5 h-3.5" />
            Field Maintenance Work Orders
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Technician Workbench: {currentUser?.name || 'Vikram Singh'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Specialization: <span className="font-semibold text-white">{currentUser?.specialization || 'HVAC & Plumbing'}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-800 px-4 py-2.5 rounded-lg border border-slate-700 shrink-0">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Active Work Orders</p>
            <p className="text-xl font-extrabold text-white">{myAssignedTasks.length}</p>
          </div>
          <div className="w-px h-8 bg-slate-700" />
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Completed Tasks</p>
            <p className="text-xl font-extrabold text-emerald-400">{completedTasks.length}</p>
          </div>
        </div>
      </div>

      {/* Active Assigned Work Orders */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Today's Assigned Maintenance Requests
        </h3>

        {myAssignedTasks.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">All Work Orders Cleared!</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">You currently have no pending assigned tasks.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myAssignedTasks.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      req.priority === 'Urgent'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : req.priority === 'High'
                        ? 'bg-orange-100 text-orange-800 border-orange-300'
                        : 'bg-blue-100 text-blue-800 border-blue-300'
                    }`}>
                      {req.priority} Priority
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                      {req.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">
                    #{req.id} • {req.issueTitle}
                  </h4>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                    {req.propertyName} • <span className="font-bold text-slate-700 dark:text-slate-200">{req.unitNumber}</span>
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
                    {req.description}
                  </p>

                  {req.imageUrl && (
                    <img
                      src={req.imageUrl}
                      alt="Issue photo"
                      className="mt-3 w-full h-36 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
                    />
                  )}
                </div>

                {/* Progress Controls */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Resolution / Work Progress Notes:
                  </label>
                  <input
                    type="text"
                    value={resolutionNotesMap[req.id] || ''}
                    onChange={(e) => setResolutionNotesMap({ ...resolutionNotesMap, [req.id]: e.target.value })}
                    placeholder="e.g. Replaced leaking valve gasket, tested pressure..."
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
                  />

                  <div className="flex items-center gap-2 pt-1">
                    {req.status !== 'In Progress' && (
                      <button
                        id={`staff-start-progress-${req.id}`}
                        onClick={() => handleUpdateStatus(req.id, 'In Progress')}
                        className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors"
                      >
                        Start Progress
                      </button>
                    )}

                    <button
                      id={`staff-mark-complete-${req.id}`}
                      onClick={() => handleUpdateStatus(req.id, 'Completed')}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Completed
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
