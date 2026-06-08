import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, LayoutDashboard, CheckSquare, LogOut, User as UserIcon } from 'lucide-react';
import { useToast } from './ToastContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const token = localStorage.getItem('token');
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showToast('Logged out successfully', 'success');
    navigate('/login');
  };

  // If user is not logged in, do not render navigation links or info
  if (!token || !user) return null;

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-t-0 border-x-0 border-b border-white/5 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-purple/20 to-brand-indigo/20 border border-brand-purple/30 group-hover:border-brand-purple/60 transition-all duration-300">
              <Shield className="h-5 w-5 text-brand-purple" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
              Task<span className="text-brand-purple font-extrabold">Vault</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/dashboard"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive('/dashboard')
                  ? 'text-white bg-white/5 border border-white/5'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
            <Link
              to="/tasks"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive('/tasks')
                  ? 'text-white bg-white/5 border border-white/5'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <CheckSquare className="h-4 w-4" />
              Tasks
            </Link>
          </div>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-4">
            {/* User Info Capsule */}
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-brand-purple to-brand-indigo flex items-center justify-center text-white font-bold text-sm">
                {user.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="h-3 w-3" />}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-200 leading-none">{user.name}</span>
                <span className="text-[10px] text-slate-400 leading-none mt-0.5">{user.email}</span>
              </div>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                  user.role === 'admin'
                    ? 'bg-brand-amber/15 border-brand-amber/30 text-brand-amber'
                    : 'bg-brand-indigo/15 border-brand-indigo/30 text-brand-indigo'
                }`}
              >
                {user.role}
              </span>
            </div>

            {/* Mobile Nav Links trigger or just a quick action icon */}
            <div className="flex md:hidden items-center gap-2">
              <Link
                to="/dashboard"
                className={`p-2 rounded-lg transition-colors ${isActive('/dashboard') ? 'bg-white/10 text-white' : 'text-slate-400'}`}
                title="Dashboard"
              >
                <LayoutDashboard className="h-4 w-4" />
              </Link>
              <Link
                to="/tasks"
                className={`p-2 rounded-lg transition-colors ${isActive('/tasks') ? 'bg-white/10 text-white' : 'text-slate-400'}`}
                title="Tasks"
              >
                <CheckSquare className="h-4 w-4" />
              </Link>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 transition-all duration-200 cursor-pointer active:scale-95"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
