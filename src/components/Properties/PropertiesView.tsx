import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { Property, User } from '../../types.js';
import { formatINR } from '../../utils/formatters.js';
import { api } from '../../services/api.js';
import { PropertyModal } from './PropertyModal.js';
import {
  Building,
  MapPin,
  Users,
  Plus,
  Search,
  Trash2,
  Edit,
  UserCheck,
  CheckCircle2
} from 'lucide-react';

export const PropertiesView: React.FC = () => {
  const { currentUser } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPropForEdit, setSelectedPropForEdit] = useState<Property | null>(null);
  const [isPropModalOpen, setIsPropModalOpen] = useState(false);
  const [assigningPropId, setAssigningPropId] = useState<string | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [unitNumber, setUnitNumber] = useState('Unit 101');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [props, tList] = await Promise.all([
        api.getProperties(),
        api.getUsers('tenant')
      ]);
      setProperties(props);
      setTenants(tList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!currentUser) return;
    if (confirm('Are you sure you want to delete this property?')) {
      try {
        await api.deleteProperty(id, currentUser.id);
        loadData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAssignTenant = async (propertyId: string) => {
    if (!selectedTenantId || !currentUser) return;
    try {
      await api.assignTenant(propertyId, selectedTenantId, unitNumber, currentUser.id);
      setAssigningPropId(null);
      setSelectedTenantId('');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProperties = properties.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Building className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Property Management Portfolio
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Overview of real estate complexes, total units, and assigned tenants
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search properties..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {(currentUser?.role === 'owner' || currentUser?.role === 'admin') && (
            <button
              id="add-property-view-btn"
              onClick={() => {
                setSelectedPropForEdit(null);
                setIsPropModalOpen(true);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Property
            </button>
          )}
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProperties.map((prop) => {
          const occupancyPercentage = Math.round((prop.occupiedUnits / prop.totalUnits) * 100);
          return (
            <div
              key={prop.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between hover:border-indigo-500 dark:hover:border-indigo-500 transition-all"
            >
              <div>
                <img
                  src={prop.imageUrl}
                  alt={prop.name}
                  className="w-full h-48 object-cover"
                />

                <div className="p-5 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {prop.location}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        ID: #{prop.id}
                      </span>
                    </div>

                    <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mt-1">
                      {prop.name}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      {prop.address}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {prop.description}
                  </p>

                  <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-slate-500 font-medium">Monthly Rent:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINR(prop.monthlyRent || 45000)} / month
                    </span>
                  </div>

                  {/* Occupancy Progress Bar */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Occupancy Rate:</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {prop.occupiedUnits} / {prop.totalUnits} Units ({occupancyPercentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all"
                        style={{ width: `${occupancyPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Assign Tenant Drawer Action & Buttons */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 space-y-3">
                {assigningPropId === prop.id ? (
                  <div className="space-y-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-indigo-200 dark:border-indigo-800">
                    <h5 className="text-xs font-bold text-indigo-900 dark:text-indigo-300">Assign Tenant to Unit</h5>
                    <select
                      value={selectedTenantId}
                      onChange={(e) => setSelectedTenantId(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
                    >
                      <option value="">-- Select Tenant --</option>
                      {tenants.map((t) => (
                        <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={unitNumber}
                      onChange={(e) => setUnitNumber(e.target.value)}
                      placeholder="e.g. Unit 302"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
                    />

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => setAssigningPropId(null)}
                        className="px-2.5 py-1 text-xs text-slate-500"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleAssignTenant(prop.id)}
                        className="px-3 py-1 bg-indigo-600 text-white font-bold text-xs rounded-md"
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    {(currentUser?.role === 'owner' || currentUser?.role === 'admin') && (
                      <button
                        onClick={() => setAssigningPropId(prop.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5 hover:bg-indigo-100"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Assign Tenant
                      </button>
                    )}

                    {(currentUser?.role === 'owner' || currentUser?.role === 'admin') && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setSelectedPropForEdit(prop);
                            setIsPropModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                          title="Edit Property"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(prop.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950"
                          title="Delete Property"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <PropertyModal
        property={selectedPropForEdit}
        isOpen={isPropModalOpen}
        onClose={() => {
          setIsPropModalOpen(false);
          setSelectedPropForEdit(null);
        }}
        onSuccess={loadData}
      />
    </div>
  );
};
