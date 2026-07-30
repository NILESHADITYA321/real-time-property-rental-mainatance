import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { MaintenanceRequest, MaintenanceStatus, User } from '../../types.js';
import { formatINR } from '../../utils/formatters.js';
import { api } from '../../services/api.js';
import { X, Wrench, Clock, CheckCircle2, UserCheck, Shield, MapPin, Send } from 'lucide-react';

interface MaintenanceDetailModalProps {
  request: MaintenanceRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

export const MaintenanceDetailModal: React.FC<MaintenanceDetailModalProps> = ({
  request,
  isOpen,
  onClose,
  onRefresh,
}) => {
  const { currentUser } = useAuth();
  const [staffList, setStaffList] = useState<User[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [status, setStatus] = useState<MaintenanceStatus>('Pending');
  const [note, setNote] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (request) {
      setStatus(request.status);
      setSelectedStaffId(request.assignedStaffId || '');
      setResolutionNotes(request.resolutionNotes || '');
    }
    if (isOpen) {
      api.getUsers('staff').then(setStaffList);
    }
  }, [request, isOpen]);

  if (!isOpen || !request) return null;

  const handleAssignStaff = async () => {
    if (!selectedStaffId || !currentUser) return;
    setLoading(true);
    try {
      await api.assignStaffToMaintenance(request.id, selectedStaffId, currentUser.id);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: MaintenanceStatus) => {
    if (!currentUser) return;
    setLoading(true);
    try {
      await api.updateMaintenanceStatus(request.id, newStatus, note, resolutionNotes, currentUser);
      onRefresh();
      setNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 pr-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                #{request.id}
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                request.priority === 'Urgent'
                  ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                  : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
              }`}>
                {request.priority} Priority
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-2">
              {request.issueTitle}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                {request.propertyName} • <span className="font-bold text-slate-700 dark:text-slate-200">{request.unitNumber}</span> • Reported by <span className="font-semibold">{request.tenantName}</span>
              </p>
              {request.estimatedCost && (
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                  Est. Cost: {formatINR(request.estimatedCost)}
                </span>
              )}
            </div>
          </div>

          <span className="px-3 py-1 text-xs font-bold rounded-lg bg-indigo-600 text-white shrink-0">
            {request.status}
          </span>
        </div>

        {/* Issue Description & Image */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Issue Description
          </h4>
          <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
            {request.description}
          </p>

          {request.imageUrl && (
            <div className="pt-2">
              <img
                src={request.imageUrl}
                alt="Issue photograph"
                className="w-full max-h-60 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
              />
            </div>
          )}
        </div>

        {/* Staff Assignment Panel (Owner / Admin) */}
        {(currentUser?.role === 'owner' || currentUser?.role === 'admin') && (
          <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3">
            <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" />
              Dispatch Maintenance Staff
            </h4>
            <div className="flex items-center gap-2">
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
              >
                <option value="">-- Select Technician --</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.specialization || 'General Maintenance'})
                  </option>
                ))}
              </select>
              <button
                onClick={handleAssignStaff}
                disabled={!selectedStaffId || loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors shrink-0"
              >
                Assign Staff
              </button>
            </div>
          </div>
        )}

        {/* Status Transition Controls (Staff / Owner / Admin) */}
        {currentUser?.role !== 'tenant' && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Update Request Workflow Status
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              {(['Pending', 'Assigned', 'In Progress', 'Completed', 'Closed'] as MaintenanceStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => handleUpdateStatus(st)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all border ${
                    request.status === st
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2">
              <input
                type="text"
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Technical resolution notes (optional)..."
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>
        )}

        {/* History Log Timeline */}
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-500" />
            Time-stamped Status History
          </h4>

          <div className="space-y-3 pl-2 border-l-2 border-indigo-200 dark:border-indigo-800">
            {request.timeline.map((item) => (
              <div key={item.id} className="relative pl-4 space-y-0.5">
                <span className="absolute -left-[17px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-white dark:ring-slate-900" />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {item.status} • <span className="text-slate-500 font-normal">by {item.updatedBy}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({new Date(item.date).toLocaleDateString()})
                  </span>
                </div>
                {item.note && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic mt-0.5">
                    "{item.note}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
