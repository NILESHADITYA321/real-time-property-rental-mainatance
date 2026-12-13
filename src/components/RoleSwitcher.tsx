import React from 'react';
import { useAuth } from '../context/AuthContext.js';
import { UserRole } from '../types.js';
import { UserCheck, Shield, Wrench, Building2, Sparkles } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { currentUser, loginAsRole } = useAuth();

  const roles: { role: UserRole; label: string; icon: React.ReactNode; user: string; bg: string }[] = [
    {
      role: 'tenant',
      label: 'Tenant',
      user: 'Nilesh Aditya (Unit 302)',
      icon: <UserCheck className="w-4 h-4" />,
      bg: 'hover:bg-emerald-50 text-emerald-700 dark:text-emerald-300'
    },
    {
      role: 'owner',
      label: 'Property Owner',
      user: 'Aarav Sharma',
      icon: <Building2 className="w-4 h-4" />,
      bg: 'hover:bg-indigo-50 text-indigo-700 dark:text-indigo-300'
    },
    {
      role: 'staff',
      label: 'Maintenance Staff',
      user: 'Vikram Singh',
      icon: <Wrench className="w-4 h-4" />,
      bg: 'hover:bg-amber-50 text-amber-700 dark:text-amber-300'
    },
    {
      role: 'admin',
      label: 'Administrator',
      user: 'Ananya Iyer',
      icon: <Shield className="w-4 h-4" />,
      bg: 'hover:bg-purple-50 text-purple-700 dark:text-purple-300'
    },
  ];

  return (
    <div id="role-switcher-bar" className="bg-slate-900 text-slate-100 px-4 py-2 text-xs border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 font-medium text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          Demo Mode Role Switcher:
        </span>
        <span className="text-slate-400 hidden sm:inline">Click any role to test perspectives & permissions in real-time</span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {roles.map((r) => {
          const isActive = currentUser?.role === r.role;
          return (
            <button
              key={r.role}
              id={`role-switch-btn-${r.role}`}
              onClick={() => loginAsRole(r.role)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-200 border ${
                isActive
                  ? 'bg-white text-slate-900 border-white shadow-sm ring-2 ring-blue-500/50 font-semibold'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
              }`}
              title={`Switch perspective to ${r.label} (${r.user})`}
            >
              {r.icon}
              <span>{r.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
