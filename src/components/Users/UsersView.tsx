import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { User, UserRole } from '../../types.js';
import { api } from '../../services/api.js';
import {
  Users,
  Search,
  Plus,
  Shield,
  Wrench,
  Building,
  UserCheck,
  Mail,
  Phone
} from 'lucide-react';

export const UsersView: React.FC = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.propertyName && u.propertyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.unitNumber && u.unitNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300';
      case 'owner':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300';
      case 'staff':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      default:
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            User & Maintenance Staff Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage system permissions, staff technical specializations, and tenant unit directory
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user name or email..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
          >
            <option value="all">All Roles</option>
            <option value="tenant">Tenants</option>
            <option value="staff">Maintenance Staff</option>
            <option value="owner">Property Owners</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
              <th className="py-3 px-3">User</th>
              <th className="py-3 px-3">System Role</th>
              <th className="py-3 px-3">Contact</th>
              <th className="py-3 px-3">Property / Unit</th>
              <th className="py-3 px-3">Specialization</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={u.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20"
                    />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-slate-100 block">
                        {u.name}
                      </span>
                      <span className="text-[10px] text-slate-400">ID: #{u.id}</span>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-3">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${getRoleBadge(u.role)}`}>
                    {u.role}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-slate-600 dark:text-slate-400 space-y-0.5">
                  <div className="flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {u.email}
                  </div>
                  {u.phone && (
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {u.phone}
                    </div>
                  )}
                </td>
                <td className="py-3.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                  {u.propertyName ? (
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{u.propertyName}</p>
                      <p className="text-[10px] text-slate-400">{u.unitNumber || 'Main Building'}</p>
                    </div>
                  ) : (
                    <span className="text-slate-400 italic">Portfolio-wide</span>
                  )}
                </td>
                <td className="py-3.5 px-3">
                  {u.specialization ? (
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-lg">
                      {u.specialization}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
