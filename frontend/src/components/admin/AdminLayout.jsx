import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/adminApi';
import { 
  Heart, LayoutDashboard, Stethoscope, Hospital, 
  Users, ScrollText, ExternalLink, LogOut, ShieldCheck, 
  Menu, X, Bell, ChevronRight
} from 'lucide-react';

export function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [escrowBalance, setEscrowBalance] = useState(null);

  useEffect(() => {
    adminApi.getOverviewStats()
      .then((res) => {
        const bal = res.data?.data?.escrow?.currentEscrowBalance || 0;
        setEscrowBalance(bal);
      })
      .catch(() => {});
  }, []);

  const navLinks = [
    {
      name: 'Dashboard Overview',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
      roles: ['super_admin', 'campaign_checker', 'finance']
    },
    {
      name: 'Medical Verification',
      path: '/admin/campaigns',
      icon: Stethoscope,
      roles: ['super_admin', 'campaign_checker']
    },
    {
      name: 'Hospital Escrow & Wires',
      path: '/admin/payouts',
      icon: Hospital,
      roles: ['super_admin', 'finance']
    },
    {
      name: 'Users & Security',
      path: '/admin/users',
      icon: Users,
      roles: ['super_admin']
    },
    {
      name: 'Audit Trail Explorer',
      path: '/admin/audit-logs',
      icon: ScrollText,
      roles: ['super_admin']
    }
  ];

  const allowedNavLinks = navLinks.filter(
    (l) => !user?.role || l.roles.includes(user.role)
  );

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* 1. Top Navigation Bar */}
      <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40 border-b border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/admin/dashboard" className="flex items-center gap-2 select-none group">
            <div className="w-8 h-8 rounded-lg bg-[#00a296] flex items-center justify-center text-white shadow-sm shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Heart className="w-4 h-4 fill-white" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-white">
                Care<span className="text-[#00a296]">Fund</span>
              </span>
              <span className="text-[10px] font-bold bg-slate-800 text-teal-300 border border-teal-500/30 px-1.5 py-0.5 rounded">
                Admin Panel
              </span>
            </div>
          </Link>
        </div>

        {/* Header Right Items */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Real-time Escrow Chip */}
          {escrowBalance !== null && (
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/90 border border-slate-700/80 px-3 py-1 rounded-full text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-400 text-[11px]">Escrow Pool:</span>
              <span className="font-black text-emerald-400">
                ₹{(escrowBalance / 100).toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* User Profile Pill */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-600 flex items-center justify-center text-white text-xs font-bold uppercase shadow-inner">
              {user?.name ? user.name[0] : 'A'}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-200 leading-tight">
                {user?.name || 'Administrator'}
              </span>
              <span className="text-[10px] font-semibold text-teal-400 uppercase tracking-wider">
                {user?.role?.replace('_', ' ') || 'Staff'}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <div className="flex flex-1 relative">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-xs"
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`fixed md:sticky top-16 left-0 bottom-0 w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between z-30 transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
          style={{ height: 'calc(100vh - 4rem)' }}
        >
          <div className="py-5 px-3 space-y-1">
            <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Platform Management
            </div>

            {allowedNavLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#00a296] text-white shadow-md shadow-teal-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/70" />}
                </Link>
              );
            })}
          </div>

          {/* Bottom Sidebar Footer */}
          <div className="p-3 border-t border-slate-800/80 space-y-2">
            <Link
              to="/"
              target="_blank"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="w-3.5 h-3.5 text-teal-400" />
                <span>View Public Platform</span>
              </div>
              <span className="text-[10px] text-slate-400">CareFund</span>
            </Link>

            <div className="px-3 py-2 bg-slate-800/50 rounded-lg text-[10px] text-slate-400 border border-slate-700/50">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Direct Escrow</span>
              </div>
              <span>RBI Regulated Bank Vault</span>
            </div>
          </div>
        </aside>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
