import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Key, Mail, User as UserIcon, Loader2, ArrowRight, ShieldAlert } from 'lucide-react';
import api from '../api/api';
import { useToast } from '../components/ToastContext';

const Register = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [loading, setLoading] = useState(false);

  // Redirect to dashboard if user is already logged in
  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    if (formData.password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      // Save credentials in storage
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      showToast(`Account created! Welcome, ${res.data.user.name}`, 'success');
      navigate('/dashboard');
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        'Registration failed. Please try again.';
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

      {/* Registration Card */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl shadow-2xl border border-white/5 animate-modal-pop">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-purple/20 to-brand-indigo/20 border border-brand-purple/30 mb-4 shadow-lg shadow-purple-500/5">
            <Shield className="h-6 w-6 text-brand-purple" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Create Account
          </h2>
          <p className="text-slate-400 text-sm mt-1.5">
            Join TaskVault and organize your workspace
          </p>
        </div>

        {/* Register Form */}
        <form id="register-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Name Input */}
          <div className="space-y-1.5 text-left">
            <label htmlFor="register-name" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <UserIcon className="h-4 w-4" />
              </span>
              <input
                id="register-name"
                name="name"
                type="text"
                required
                className="glass-input pl-10"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Email Input */}
          <div className="space-y-1.5 text-left">
            <label htmlFor="register-email" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                id="register-email"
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
            <label htmlFor="register-password" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Key className="h-4 w-4" />
              </span>
              <input
                id="register-password"
                name="password"
                type="password"
                required
                className="glass-input pl-10"
                placeholder="•••••••• (min 6 chars)"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Role Dropdown */}
          <div className="space-y-1.5 text-left">
            <label htmlFor="register-role" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account Role
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <select
                id="register-role"
                name="role"
                className="glass-input pl-10 appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                  backgroundPosition: 'right 0.75rem center',
                  backgroundSize: '1.25rem',
                  backgroundRepeat: 'no-repeat'
                }}
                value={formData.role}
                onChange={handleChange}
              >
                <option value="user" className="bg-slate-900 text-white">Standard User</option>
                <option value="admin" className="bg-slate-900 text-white">Administrator</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            id="register-submit"
            type="submit"
            disabled={loading}
            className="glass-btn-primary w-full mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Register
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Login Redirect */}
        <div className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-purple hover:text-brand-purple/80 font-semibold transition-colors">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
