import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  CheckCircle, 
  Clock, 
  Activity, 
  AlertCircle,
  Filter,
  User as UserIcon
} from 'lucide-react';
import api from '../api/api';
import { useToast } from '../components/ToastContext';

const Tasks = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering and Searching State
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal Control
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'pending',
  });
  
  // Delete Confirmation Modal Control
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const [apiLoading, setApiLoading] = useState(false);

  useEffect(() => {
    // Get user details
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchTasks();
  }, [navigate]);

  // Apply filters whenever tasks list, status filter, or search query changes
  useEffect(() => {
    let result = [...tasks];

    // Status Filter
    if (statusFilter !== 'all') {
      result = result.filter(t => t.status === statusFilter);
    }

    // Search Query (matches title or description)
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        t => 
          t.title.toLowerCase().includes(query) || 
          t.description.toLowerCase().includes(query)
      );
    }

    setFilteredTasks(result);
  }, [tasks, statusFilter, searchQuery]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.tasks || []);
    } catch (error) {
      showToast('Failed to load tasks from database', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setTaskForm({ title: '', description: '', status: 'pending' });
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setModalMode('edit');
    setCurrentTaskId(task._id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    setTaskForm({
      ...taskForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      showToast('Task title is required', 'error');
      return;
    }

    setApiLoading(true);
    try {
      if (modalMode === 'create') {
        const res = await api.post('/tasks', taskForm);
        setTasks([res.data.task, ...tasks]);
        showToast('Task created successfully', 'success');
      } else {
        const res = await api.put(`/tasks/${currentTaskId}`, taskForm);
        setTasks(tasks.map(t => t._id === currentTaskId ? res.data.task : t));
        showToast('Task updated successfully', 'success');
      }
      setShowModal(false);
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Failed to save task';
      showToast(errMsg, 'error');
    } finally {
      setApiLoading(false);
    }
  };

  const confirmDelete = (task) => {
    setTaskToDelete(task);
    setShowDeleteModal(true);
  };

  const handleDeleteSubmit = async () => {
    if (!taskToDelete) return;

    setApiLoading(true);
    try {
      await api.delete(`/tasks/${taskToDelete._id}`);
      setTasks(tasks.filter(t => t._id !== taskToDelete._id));
      showToast('Task deleted successfully', 'success');
      setShowDeleteModal(false);
      setTaskToDelete(null);
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Failed to delete task';
      showToast(errMsg, 'error');
    } finally {
      setApiLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'done':
        return (
          <span className="status-badge bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
            <CheckCircle className="h-3 w-3" />
            Done
          </span>
        );
      case 'in-progress':
        return (
          <span className="status-badge bg-indigo-500/10 border-indigo-500/20 text-indigo-400">
            <Activity className="h-3 w-3 animate-pulse" />
            In Progress
          </span>
        );
      default:
        return (
          <span className="status-badge bg-rose-500/10 border-rose-500/20 text-rose-400">
            <Clock className="h-3 w-3" />
            Pending
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in text-left">
      
      {/* Header and Actions bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Tasks Repository</h1>
          <p className="text-slate-400 text-sm mt-1">Manage and track your tasks checklist</p>
        </div>
        <button
          id="task-create-btn"
          onClick={openCreateModal}
          className="glass-btn-primary self-start sm:self-auto"
        >
          <Plus className="h-5 w-5" />
          Create New Task
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search */}
        <div className="sm:col-span-2 relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            className="glass-input pl-10"
            placeholder="Search task title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter Dropdown */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Filter className="h-4 w-4" />
          </span>
          <select
            id="task-filter"
            className="glass-input pl-10 appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
              backgroundPosition: 'right 0.75rem center',
              backgroundSize: '1.25rem',
              backgroundRepeat: 'no-repeat'
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all" className="bg-slate-900 text-white">All Statuses</option>
            <option value="pending" className="bg-slate-900 text-white">Pending</option>
            <option value="in-progress" className="bg-slate-900 text-white">In Progress</option>
            <option value="done" className="bg-slate-900 text-white">Completed</option>
          </select>
        </div>
      </div>

      {/* Task List/Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-10 w-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-400 text-sm mt-3">Fetching task repository...</span>
        </div>
      ) : filteredTasks.length > 0 ? (
        <div id="task-list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => {
            // Check if user has permissions (either admin or owner)
            const canModify = user?.role === 'admin' || task.user?._id === user?._id;

            return (
              <div 
                key={task._id} 
                className="glass-panel p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden group glass-panel-hover"
              >
                {/* Decorative glow inside card */}
                <div className="absolute right-0 top-0 -translate-y-1/2 translate-x-1/2 w-24 h-24 rounded-full bg-brand-purple/5 blur-xl group-hover:bg-brand-purple/10 transition-all duration-300" />
                
                {/* Task Content */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-lg text-white leading-tight break-words pr-2">
                      {task.title}
                    </h3>
                    <div className="flex-shrink-0">
                      {getStatusBadge(task.status)}
                    </div>
                  </div>
                  
                  <p className="text-slate-400 text-sm whitespace-pre-wrap leading-relaxed min-h-[4rem]">
                    {task.description || <em className="text-slate-600">No description provided</em>}
                  </p>
                </div>

                {/* Card Footer Actions */}
                <div className="mt-6 border-t border-white/5 pt-4 flex items-center justify-between gap-4">
                  {/* Creator tag (Always present, highlights specifically in admin view) */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <UserIcon className="h-3.5 w-3.5" />
                    <span className="truncate max-w-[120px]">
                      {user?.role === 'admin' ? (
                        <>Owner: <strong>{task.user?.name || 'Unknown'}</strong></>
                      ) : (
                        'Owner: You'
                      )}
                    </span>
                  </div>

                  {/* Modify triggers */}
                  {canModify && (
                    <div className="flex items-center gap-2">
                      <button
                        id={`edit-task-${task._id}`}
                        onClick={() => openEditModal(task)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-brand-purple/20 text-slate-400 hover:text-white border border-white/5 hover:border-brand-purple/30 transition-all duration-200 cursor-pointer"
                        title="Edit Task"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        id={`delete-task-${task._id}`}
                        onClick={() => confirmDelete(task)}
                        className="p-2 rounded-lg bg-brand-rose/10 hover:bg-brand-rose/20 text-brand-rose border border-brand-rose/10 hover:border-brand-rose/30 transition-all duration-200 cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel p-16 rounded-2xl flex flex-col items-center justify-center text-center">
          <AlertCircle className="h-12 w-12 text-slate-600 mb-4" />
          <h3 className="text-lg font-bold text-white">No tasks matched</h3>
          <p className="text-slate-400 text-sm mt-1 max-w-sm">
            We couldn't find any tasks matching your filters. Create a new one to get started.
          </p>
          <button
            onClick={openCreateModal}
            className="glass-btn-primary py-2.5 px-4 mt-6"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        </div>
      )}

      {/* CREATE & EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <div 
            onClick={() => setShowModal(false)}
            className="absolute inset-0 bg-brand-dark/80 backdrop-blur-sm transition-all duration-300"
          />
          
          {/* Modal Card */}
          <div 
            id="task-modal"
            className="relative w-full max-w-md glass-panel p-6 rounded-2xl border border-white/10 shadow-2xl animate-modal-pop text-left"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-white">
                {modalMode === 'create' ? 'Create New Task' : 'Edit Task'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Title Input */}
              <div className="space-y-1">
                <label htmlFor="task-title-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Task Title
                </label>
                <input
                  id="task-title-input"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Write architecture notes"
                  className="glass-input"
                  value={taskForm.title}
                  onChange={handleInputChange}
                />
              </div>

              {/* Description Input */}
              <div className="space-y-1">
                <label htmlFor="task-desc-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </label>
                <textarea
                  id="task-desc-input"
                  name="description"
                  rows="3"
                  placeholder="Add details about this task..."
                  className="glass-input resize-none"
                  value={taskForm.description}
                  onChange={handleInputChange}
                />
              </div>

              {/* Status Selector */}
              <div className="space-y-1">
                <label htmlFor="task-status-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </label>
                <div className="relative">
                  <select
                    id="task-status-input"
                    name="status"
                    className="glass-input appearance-none cursor-pointer"
                    style={{
                      backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                      backgroundPosition: 'right 0.75rem center',
                      backgroundSize: '1.25rem',
                      backgroundRepeat: 'no-repeat'
                    }}
                    value={taskForm.status}
                    onChange={handleInputChange}
                  >
                    <option value="pending" className="bg-slate-900 text-white">Pending</option>
                    <option value="in-progress" className="bg-slate-900 text-white">In Progress</option>
                    <option value="done" className="bg-slate-900 text-white">Completed</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="glass-btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  id="task-submit-btn"
                  type="submit"
                  disabled={apiLoading}
                  className="glass-btn-primary flex-1"
                >
                  {apiLoading ? 'Saving...' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setShowDeleteModal(false)}
            className="absolute inset-0 bg-brand-dark/80 backdrop-blur-sm transition-all duration-300"
          />
          
          <div className="relative w-full max-w-sm glass-panel p-6 rounded-2xl border border-brand-rose/20 shadow-2xl animate-modal-pop text-center">
            <div className="p-3 rounded-full bg-brand-rose/15 text-brand-rose inline-block mb-4">
              <AlertCircle className="h-6 w-6" />
            </div>
            
            <h3 className="text-lg font-bold text-white mb-2">Delete Task</h3>
            <p className="text-slate-400 text-sm mb-6">
              Are you sure you want to delete <strong>"{taskToDelete?.title}"</strong>? This action is permanent and cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="glass-btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteSubmit}
                disabled={apiLoading}
                className="glass-btn-danger flex-1"
              >
                {apiLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
