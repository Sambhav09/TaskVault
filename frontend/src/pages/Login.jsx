import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, Key, Mail, Loader2, ArrowRight } from 'lucide-react';
import api from '../api/api';
import { useToast } from '../components/ToastContext';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  // If token is already present, redirect to dashboard
  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/dashboard');
    }

    // Check if redirected because of expired session
    if (searchParams.get('expired') === 'true') {
      showToast('Session expired. Please log in again.', 'warning');
    }
  }, [navigate, searchParams, showToast]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      showToast('Please fill out all fields', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password,
      });

      // Save credentials in storage
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      showToast(`Welcome back, ${res.data.user.name}!`, 'success');
      navigate('/dashboard');
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        'Login failed. Please check credentials.';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-brand-purple/10 blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-brand-indigo/10 blur-3xl -z-10" />

      {/* Login Card */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl shadow-2xl border border-white/5 animate-modal-pop">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-purple/20 to-brand-indigo/20 border border-brand-purple/30 mb-4 shadow-lg shadow-purple-500/5">
            <Shield className="h-6 w-6 text-brand-purple" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Task<span className="text-brand-purple font-extrabold">Vault</span> Login
          </h2>
          <p className="text-slate-400 text-sm mt-1.5">
            Securely access and store your tasks
          </p>
        </div>

        {/* Login Form */}
        <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
          {/* Email Input */}
          <div className="space-y-1.5 text-left">
            <label htmlFor="login-email" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                className="glass-input pl-10"
                placeholder="name@company.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5 text-left">
            <div className="flex justify-between items-center">
              <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Key className="h-4 w-4" />
              </span>
              <input
                id="login-password"
                name="password"
                type="password"
                required
                className="glass-input pl-10"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="glass-btn-primary w-full mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Register Redirect */}
        <div className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-purple hover:text-brand-purple/80 font-semibold transition-colors">
            Register Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
