import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User as UserIcon, 
  ShieldCheck, 
  Activity, 
  CheckCircle2, 
  Clock, 
  FolderKanban, 
  ArrowRight, 
  Plus, 
  Users 
} from 'lucide-react';
import api from '../api/api';
import { useToast } from '../components/ToastContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [allUsersCount, setAllUsersCount] = useState(0);

  useEffect(() => {
    // Read user details from storage
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    // Fetch tasks to calculate stats
    const fetchStats = async () => {
      try {
        const res = await api.get('/tasks');
        const tasks = res.data.tasks || [];
        
        const pending = tasks.filter(t => t.status === 'pending').length;
        const inProgress = tasks.filter(t => t.status === 'in-progress').length;
        const completed = tasks.filter(t => t.status === 'done').length;

        setStats({
          total: tasks.length,
          pending,
          inProgress,
          completed
        });

        // If admin, find count of unique task owners
        if (parsedUser.role === 'admin') {
          const uniqueOwners = new Set(tasks.map(t => t.user?._id).filter(Boolean));
          setAllUsersCount(uniqueOwners.size || 1); // fallback to at least 1
        }
      } catch (error) {
        showToast('Failed to load dashboard metrics', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [navigate, showToast]);

  if (loading || !user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="h-8 w-8 border-4 border-brand-purple border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Calculate percentages for SVG rings
  const completedPercent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const inProgressPercent = stats.total > 0 ? Math.round((stats.inProgress / stats.total) * 100) : 0;
  const pendingPercent = stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Welcome & Role Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Glow behind profile */}
        <div className="absolute right-0 top-0 -translate-y-1/2 translate-x-1/2 w-48 h-48 rounded-full bg-brand-purple/5 blur-2xl -z-10" />
        
        <div className="flex items-center gap-4 text-left">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-brand-purple to-brand-indigo flex items-center justify-center text-white shadow-lg shadow-purple-500/10">
            {user.role === 'admin' ? (
              <ShieldCheck className="h-8 w-8" />
            ) : (
              <UserIcon className="h-8 w-8" />
            )}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, <span id="dashboard-user-name" className="bg-gradient-to-r from-brand-purple to-brand-indigo bg-clip-text text-transparent">{user.name}</span>!
            </h1>
            <p className="text-slate-400 text-sm mt-1 flex items-center gap-1.5">
              <span>Account Mode:</span>
              <span id="dashboard-user-role" className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                user.role === 'admin' 
                  ? 'bg-brand-amber/15 text-brand-amber border border-brand-amber/25' 
                  : 'bg-brand-indigo/15 text-brand-indigo border border-brand-indigo/25'
              }`}>
                {user.role === 'admin' ? 'Administrator' : 'Standard User'}
              </span>
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <Link to="/tasks" className="glass-btn-primary py-2.5 px-5 flex-1 md:flex-none">
            Manage Tasks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Admin Notice */}
      {user.role === 'admin' && (
        <div className="glass-panel p-4 rounded-xl border border-brand-amber/20 bg-brand-amber/5 flex items-start gap-3 text-left">
          <ShieldCheck className="h-5 w-5 text-brand-amber mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-brand-amber">Administrative Privilege Activated</h4>
            <p className="text-slate-400 text-xs mt-0.5">
              As an administrator, you have access to view, update, and delete tasks created by all users across this workspace.
            </p>
          </div>
        </div>
      )}

      {/* Numerical Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Total Tasks */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden text-left glass-panel-hover">
          <div className="absolute right-3 top-3 text-slate-700/30">
            <FolderKanban className="h-10 w-10" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Tasks</p>
          <h3 id="dashboard-total-tasks" className="text-3xl sm:text-4xl font-extrabold text-white mt-2">{stats.total}</h3>
          <p className="text-slate-500 text-xs mt-2">Active tasks stored</p>
        </div>

        {/* Pending */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden text-left glass-panel-hover">
          <div className="absolute right-3 top-3 text-brand-rose/20">
            <Clock className="h-10 w-10" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending</p>
          <h3 id="dashboard-pending-tasks" className="text-3xl sm:text-4xl font-extrabold text-white mt-2">{stats.pending}</h3>
          <p className="text-brand-rose text-xs mt-2 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-rose animate-pulse"></span>
            {pendingPercent}% of total
          </p>
        </div>

        {/* In Progress */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden text-left glass-panel-hover">
          <div className="absolute right-3 top-3 text-brand-indigo/20">
            <Activity className="h-10 w-10" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">In Progress</p>
          <h3 id="dashboard-in-progress-tasks" className="text-3xl sm:text-4xl font-extrabold text-white mt-2">{stats.inProgress}</h3>
          <p className="text-brand-indigo text-xs mt-2 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-indigo animate-pulse"></span>
            {inProgressPercent}% of total
          </p>
        </div>

        {/* Completed */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden text-left glass-panel-hover">
          <div className="absolute right-3 top-3 text-brand-emerald/20">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed</p>
          <h3 id="dashboard-completed-tasks" className="text-3xl sm:text-4xl font-extrabold text-white mt-2">{stats.completed}</h3>
          <p className="text-brand-emerald text-xs mt-2 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald"></span>
            {completedPercent}% completed
          </p>
        </div>
      </div>

      {/* Visual Progress Breakdown & Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Dynamic Graphic Board */}
        <div className="glass-panel p-6 rounded-2xl md:col-span-2 text-left flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Status Breakdown</h3>
            <p className="text-slate-400 text-xs">Visual distribution of tasks</p>
          </div>

          <div className="my-6 space-y-4">
            {/* Custom SVG Gradient Bar */}
            {stats.total > 0 ? (
              <div className="space-y-4">
                {/* Pending Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-300">Pending</span>
                    <span className="text-brand-rose">{stats.pending} ({pendingPercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-950/50 rounded-full h-2.5 overflow-hidden border border-white/5">
                    <div 
                      className="bg-gradient-to-r from-brand-rose to-rose-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${pendingPercent}%` }}
                    />
                  </div>
                </div>

                {/* In Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-300">In Progress</span>
                    <span className="text-brand-indigo">{stats.inProgress} ({inProgressPercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-950/50 rounded-full h-2.5 overflow-hidden border border-white/5">
                    <div 
                      className="bg-gradient-to-r from-brand-indigo to-indigo-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${inProgressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Completed Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-300">Completed</span>
                    <span className="text-brand-emerald">{stats.completed} ({completedPercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-950/50 rounded-full h-2.5 overflow-hidden border border-white/5">
                    <div 
                      className="bg-gradient-to-r from-brand-emerald to-emerald-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${completedPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-slate-500">
                <FolderKanban className="h-12 w-12 text-slate-700 mb-2" />
                <p className="text-sm">No tasks created yet</p>
                <Link to="/tasks" className="text-brand-purple text-xs font-semibold mt-1 hover:underline">
                  Create your first task
                </Link>
              </div>
            )}
          </div>

          <div className="border-t border-white/5 pt-4 text-xs text-slate-500 flex justify-between">
            <span>System State: Online</span>
            <span>Real-time calculation</span>
          </div>
        </div>

        {/* Quick Summary Circle */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between items-center text-center">
          <div className="text-left w-full">
            <h3 className="text-lg font-bold text-white mb-1">Completion</h3>
            <p className="text-slate-400 text-xs">Total productivity index</p>
          </div>

          {/* SVG Progress Circle */}
          <div className="relative flex items-center justify-center my-6">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="52"
                className="stroke-slate-900"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="52"
                className="stroke-brand-purple transition-all duration-500"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 52}
                strokeDashoffset={2 * Math.PI * 52 * (1 - completedPercent / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-white">{completedPercent}%</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Done</span>
            </div>
          </div>

          {/* Stats summary footer info */}
          {user.role === 'admin' ? (
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Users className="h-4 w-4 text-brand-purple" />
              <span>Monitoring <strong>{allUsersCount}</strong> registered {allUsersCount === 1 ? 'user' : 'users'}</span>
            </div>
          ) : (
            <div className="text-xs text-slate-400">
              {stats.completed} of {stats.total} goals met
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
