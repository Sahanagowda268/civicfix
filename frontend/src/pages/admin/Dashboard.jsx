import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { Bar, Pie } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Link } from 'react-router-dom';
import { 
  Filter, UserPlus, Activity, Loader2, Edit3, 
  CheckCircle, Clock, AlertTriangle, Send, 
  ShieldAlert, Database, MapPin, Download, Eye, Zap,
  Users
} from 'lucide-react';
import { toast } from 'react-toastify';
import { generateComplaintPDF } from '../../utils/pdfGenerator';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' or 'users'
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', priority: '', remarks: '' });

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, wRes, aRes, uRes] = await Promise.all([
        API.get('/complaints/all'),
        API.get('/admin/workers'),
        API.get('/admin/analytics'),
        API.get('/admin/users')
      ]);
      setComplaints(Array.isArray(cRes.data) ? cRes.data : []);
      setWorkers(Array.isArray(wRes.data) ? wRes.data : []);
      setAnalytics(aRes.data || null);
      setUsers(Array.isArray(uRes.data) ? uRes.data : []);
    } catch (error) {
      toast.error("Failed to load administration data.");
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (complaintId, workerId) => {
    try {
      await API.post('/admin/assign', { complaintId, workerId });
      toast.success('Resource assigned successfully');
      fetchData();
    } catch (error) {
      toast.error('Assignment failed');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/update-complaint', {
        complaintId: selectedComplaint.id,
        ...updateForm
      });
      toast.success('System parameters updated');
      setSelectedComplaint(null);
      fetchData();
    } catch (error) {
      toast.error('Update operation failed');
    }
  };

  const handleDownloadReport = (c) => {
    toast.info("Generating system report...");
    // We'll show a hidden div for PDF capture
    setSelectedComplaint(c);
    setTimeout(() => {
        generateComplaintPDF(c);
    }, 500);
  };

  const handleExportAudit = async () => {
    try {
      toast.info("Generating CSV Audit Report...");
      const response = await API.get('/admin/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'quarterly_audit.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Audit Report Downloaded successfully.");
    } catch (error) {
      toast.error('Failed to generate Audit Report');
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } }
    }
  };

  const barData = {
    labels: analytics?.categories ? Object.keys(analytics.categories) : [],
    datasets: [{
      label: 'Volume',
      data: analytics?.categories ? Object.values(analytics.categories) : [],
      backgroundColor: 'rgba(139, 92, 246, 0.6)',
      borderRadius: 12,
      borderWidth: 0,
    }]
  };

  const safeComplaints = Array.isArray(complaints) ? complaints : [];
  const filteredComplaints = filterStatus === 'ALL' 
    ? safeComplaints 
    : safeComplaints.filter(c => c?.status === filterStatus);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <Loader2 className="animate-spin text-purple-500 mb-4" size={48} />
      <p className="text-xl font-black text-purple-400 uppercase tracking-widest animate-pulse">Initializing Terminal</p>
    </div>
  );

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-12 pb-24"
    >
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 mb-12">
        <motion.div variants={item}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-xl shadow-purple-500/10">
                <Database size={24} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-400/80">Command Core v2.4</p>
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter leading-tight">
            Central <span className="neon-text">Intelligence</span>
          </h1>
          <p className="text-slate-500 font-bold text-lg mt-2">Managing <span className="text-white">{complaints.length}</span> active sector reports.</p>
        </motion.div>

        <motion.div variants={item} className="flex gap-4">
           <div className="glass-card px-6 py-4 rounded-2xl border-white/10 flex items-center gap-4 backdrop-blur-2xl">
              <div className="flex flex-col">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">System Health</p>
                 <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
                    <span className="text-xs font-black text-white uppercase tracking-tighter">Nominal</span>
                 </div>
              </div>
           </div>
        </motion.div>
      </header>

      {/* Analytics Command Center */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <motion.div variants={item} className="lg:col-span-1 space-y-8">
            <div className="glass-card p-10 rounded-[3rem] border-white/5 space-y-8 bg-white/[0.01]">
                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                    <Activity size={18} className="text-purple-500" /> Metrics
                </h3>
                <div className="space-y-6">
                    <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <span>Total Complaints</span>
                            <span className="text-white">{complaints.length}</span>
                        </div>
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <span>Resolved Complaints</span>
                            <span className="text-emerald-400">{complaints.filter(c => c.status === 'RESOLVED').length}</span>
                        </div>
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <span>Resolution Rate</span>
                            <span className="text-emerald-400">{Math.round((complaints.filter(c => c.status === 'RESOLVED').length / (complaints.length || 1)) * 100)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-2">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(complaints.filter(c => c.status === 'RESOLVED').length / (complaints.length || 1)) * 100}%` }}
                                className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div 
                className="glass-card p-8 rounded-[2.5rem] border-white/5 flex flex-col items-center text-center group cursor-pointer hover:bg-white/[0.03]"
                onClick={handleExportAudit}
            >
                <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 border border-blue-500/20 mb-6 group-hover:scale-110 transition-transform">
                    <Download size={28} />
                </div>
                <h4 className="text-xs font-black text-white uppercase tracking-widest mb-2">Quarterly Audit</h4>
                <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase tracking-tighter">Sync local data with central records</p>
            </div>
        </motion.div>

        <motion.div 
          variants={item}
          className="lg:col-span-3 glass-card p-10 rounded-[3.5rem] border-white/5 relative overflow-hidden bg-white/[0.01]"
        >
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black text-white tracking-tighter flex items-center gap-3">
               <Zap className="text-purple-500" fill="currentColor" size={20} /> Operational Trends
            </h3>
            <div className="flex gap-2">
                {['24H', '7D', '30D'].map(t => (
                    <button key={t} className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${t === '7D' ? 'bg-purple-600 border-purple-600 text-white' : 'border-white/5 text-slate-500 hover:text-white hover:bg-white/5'}`}>{t}</button>
                ))}
            </div>
          </div>
          <div className="h-64">
            <Bar data={barData} options={chartOptions} />
          </div>
        </motion.div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-4 border-b border-white/5 pb-4">
        <button 
          onClick={() => setActiveTab('inventory')}
          className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'inventory' ? 'bg-purple-600 text-white shadow-xl shadow-purple-600/20' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
        >
          Inventory Hub
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'users' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
        >
          User Registry
        </button>
      </div>

      {/* Data Table */}
      {activeTab === 'inventory' ? (
        <div className="glass-card rounded-[3.5rem] border-white/5 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="p-10 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <div className="flex items-center gap-3">
               <Database className="text-purple-500" size={24} />
               <h3 className="text-2xl font-black text-white tracking-tighter">Inventory Core</h3>
            </div>
            <div className="flex items-center gap-4">
              <select 
                className="bg-[#10111a] border border-white/10 text-[10px] font-black uppercase tracking-widest rounded-xl px-6 py-2.5 text-white outline-none focus:border-purple-500 appearance-none cursor-pointer"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All States</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
              <span className="bg-purple-600 text-white px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-purple-600/20">
                {filteredComplaints.length} Records
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/[0.01] border-b border-white/5">
                <tr>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Subject Details</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Category</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Criticality</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">System State</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Protocols</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <AnimatePresence mode="popLayout">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-10 py-24 text-center text-gray-600 font-bold italic uppercase tracking-widest text-sm">No encrypted data available.</td>
                    </tr>
                  ) : (
                    filteredComplaints.map((c) => (
                      <motion.tr 
                        key={c.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-white/[0.02] transition-colors group"
                      >
                        <td className="px-10 py-8">
                          <Link to={`/complaint/${c.id}`} className="block">
                            <p className="font-black text-white text-lg tracking-tight group-hover:text-purple-400 transition-colors">{c?.title || 'System UID-X'}</p>
                          </Link>
                          <p className="text-xs text-gray-500 font-bold mt-1.5 flex items-center gap-1.5 uppercase tracking-tighter opacity-60">
                             <MapPin size={12} className="text-purple-500" /> {c?.address || 'Geolocation Encrypted'}
                          </p>
                        </td>
                        <td className="px-10 py-8">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400 border border-purple-500/20 px-4 py-1.5 rounded-xl bg-purple-500/5">
                              {c?.category || 'General'}
                            </span>
                        </td>
                        <td className="px-10 py-8">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] ${
                            c?.priority === 'URGENT' ? 'bg-red-500/10 text-red-500 border border-red-500/20 shadow-[0_0_15px_rgba(244,63,94,0.15)]' : 'bg-white/5 text-gray-500 border border-white/10'
                          }`}>
                            {c?.priority || 'Standard'}
                          </span>
                        </td>
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-3">
                             <div className={`w-2.5 h-2.5 rounded-full ${
                                 c?.status === 'RESOLVED' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 
                                 c?.status === 'IN_PROGRESS' ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-purple-500 shadow-[0_0_10px_rgba(139,92,246,0.5)] animate-pulse'
                             }`} />
                             <span className="text-xs font-black text-white/80 uppercase tracking-widest">{c?.status || 'Active'}</span>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <div className="flex gap-3">
                            <motion.button 
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                setSelectedComplaint(c);
                                setUpdateForm({ status: c.status, priority: c.priority, remarks: c.adminRemarks || '' });
                              }}
                              className="bg-white/5 text-white p-3.5 rounded-2xl border border-white/5 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all shadow-xl"
                              title="Override Protocol"
                            >
                              <Edit3 size={18} className="text-purple-400" />
                            </motion.button>
                            
                            <motion.button 
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDownloadReport(c)}
                              className="bg-white/5 text-white p-3.5 rounded-2xl border border-white/5 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all shadow-xl"
                              title="Generate Intelligence Report"
                            >
                              <Download size={18} className="text-blue-400" />
                            </motion.button>
  
                            {c.status === 'SUBMITTED' && (
                                <div className="flex gap-3">
                                    <select 
                                      className="bg-[#1e1f29] border border-white/5 text-[10px] font-black uppercase tracking-widest rounded-2xl px-5 py-2 outline-none focus:border-purple-500 shadow-xl text-white appearance-none cursor-pointer"
                                      id={`worker-select-${c.id}`}
                                    >
                                      <option value="" className="bg-[#1e1f29]">Manual Override</option>
                                      {workers.map(w => (
                                        <option key={w.id} value={w.id} className="bg-[#1e1f29]">{w.fullName || w.username}</option>
                                      ))}
                                    </select>
                                    <motion.button 
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        const workerId = document.getElementById(`worker-select-${c.id}`).value;
                                        if (workerId) handleAssign(c.id, workerId);
                                        else toast.warning('Select operative first.');
                                      }}
                                      className="bg-purple-600 text-white p-3.5 rounded-2xl shadow-xl shadow-purple-600/20 hover:bg-purple-500 transition-all"
                                    >
                                      <UserPlus size={18} />
                                    </motion.button>
                                </div>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-[3.5rem] border-white/5 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="p-10 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <div className="flex items-center gap-3">
               <Users className="text-blue-500" size={24} />
               <h3 className="text-2xl font-black text-white tracking-tighter">User Registry</h3>
            </div>
            <span className="bg-blue-600 text-white px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-600/20">
              {users.length} Active Profiles
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/[0.01] border-b border-white/5">
                <tr>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Identity</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Communication</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Roles</th>
                  <th className="px-10 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Registration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 font-black text-xl">
                            {u.fullName?.[0] || u.username[0].toUpperCase()}
                          </div>
                          <div>
                             <p className="font-black text-white text-lg tracking-tight">{u.fullName || 'No Name Provided'}</p>
                             <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">@{u.username}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-sm text-gray-300 font-bold">{u.email}</p>
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">{u.phone || 'Phone Unlinked'}</p>
                    </td>
                    <td className="px-10 py-8">
                       <div className="flex flex-wrap gap-2">
                          {u.roles.map(r => (
                            <span key={r.name} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                               {r.name.replace('ROLE_', '')}
                            </span>
                          ))}
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Citizen ID</p>
                       <p className="text-sm text-white font-bold">{u.citizenId || 'UNVERIFIED'}</p>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Reports</p>
                       <div className="flex items-center gap-2">
                          <span className="text-xl font-black text-purple-400">{u.complaintCount || 0}</span>
                          <Activity size={14} className="text-purple-500/50" />
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Override Terminal Modal */}
      <AnimatePresence>
        {selectedComplaint && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="bg-[#10111a] w-full max-w-2xl rounded-[4rem] border border-white/10 shadow-[0_0_50px_rgba(139,92,246,0.1)] overflow-hidden"
             >
                <div className="p-10 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                   <div className="flex items-center gap-4">
                      <Zap className="text-purple-500" fill="currentColor" />
                      <h3 className="text-3xl font-black text-white tracking-tighter">Protocol <span className="neon-text">Override</span></h3>
                   </div>
                   <button onClick={() => setSelectedComplaint(null)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/5 text-gray-500 hover:text-white transition-all">
                      <Zap size={24} />
                   </button>
                </div>
                <form onSubmit={handleUpdate} className="p-10 space-y-10">
                    {/* AI Intelligence Insights */}
                    <div className="bg-purple-500/5 border border-purple-500/10 rounded-[2.5rem] p-8 space-y-4">
                        <div className="flex items-center gap-3 mb-2">
                            <ShieldAlert className="text-purple-500" size={18} />
                            <h4 className="text-xs font-black text-white uppercase tracking-widest">AI Intelligence Insight</h4>
                        </div>
                        <div className="grid grid-cols-3 gap-6">
                            <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Detected Category</p>
                                <p className="text-sm font-bold text-white">{selectedComplaint.category || 'N/A'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Target Dept</p>
                                <p className="text-sm font-bold text-white">{selectedComplaint.department || 'PENDING'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Confidence</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-purple-400">{selectedComplaint.aiConfidence || '0%'}</span>
                                    <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-purple-500" 
                                            style={{ width: selectedComplaint.aiConfidence || '0%' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                   <div className="grid grid-cols-2 gap-10">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-4">System State</label>
                         <select 
                            className="w-full p-6 bg-white/5 border border-white/5 rounded-3xl outline-none focus:border-purple-500 transition-all font-black uppercase tracking-widest text-sm text-white cursor-pointer"
                            value={updateForm.status}
                            onChange={(e) => setUpdateForm({...updateForm, status: e.target.value})}
                         >
                            <option value="SUBMITTED" className="bg-[#10111a]">SUBMITTED</option>
                            <option value="ASSIGNED" className="bg-[#10111a]">ASSIGNED</option>
                            <option value="IN_PROGRESS" className="bg-[#10111a]">IN PROGRESS</option>
                            <option value="RESOLVED" className="bg-[#10111a]">RESOLVED</option>
                            <option value="REJECTED" className="bg-[#10111a]">REJECTED</option>
                         </select>
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-4">Priority Level</label>
                         <select 
                            className="w-full p-6 bg-white/5 border border-white/5 rounded-3xl outline-none focus:border-purple-500 transition-all font-black uppercase tracking-widest text-sm text-white cursor-pointer"
                            value={updateForm.priority}
                            onChange={(e) => setUpdateForm({...updateForm, priority: e.target.value})}
                         >
                            <option value="LOW" className="bg-[#10111a]">LOW</option>
                            <option value="MEDIUM" className="bg-[#10111a]">MEDIUM</option>
                            <option value="HIGH" className="bg-[#10111a]">HIGH</option>
                            <option value="URGENT" className="bg-[#10111a]">URGENT</option>
                         </select>
                      </div>
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 ml-4">Official Remarks</label>
                      <textarea 
                         className="w-full p-8 bg-white/5 border border-white/5 rounded-[3rem] outline-none focus:border-purple-500 transition-all font-medium h-48 text-white text-lg leading-relaxed"
                         placeholder="Enter encrypted remarks or resolution logs..."
                         value={updateForm.remarks}
                         onChange={(e) => setUpdateForm({...updateForm, remarks: e.target.value})}
                      />
                   </div>
                   <motion.button 
                     whileHover={{ scale: 1.02 }}
                     whileTap={{ scale: 0.98 }}
                     type="submit" 
                     className="w-full bg-neon-gradient text-white py-6 rounded-[2.5rem] font-black text-xl shadow-2xl shadow-purple-600/30 flex items-center justify-center gap-4 uppercase tracking-[0.1em]"
                   >
                      <Send size={24} /> Commit Changes
                   </motion.button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hidden div for PDF generation - kept in DOM but invisible to user */}
      <div style={{ 
        position: 'fixed', 
        opacity: 0, 
        pointerEvents: 'none', 
        zIndex: -1,
        left: 0,
        top: 0
      }}>
          <div id="complaint-report-content" style={{ padding: '60px', width: '800px', background: 'white', color: 'black', fontFamily: 'Arial, sans-serif' }}>
              <h1 style={{ fontSize: '32px', fontWeight: '900', borderBottom: '4px solid black', paddingBottom: '10px' }}>CIVICFIX OFFICIAL REPORT</h1>
              <div style={{ marginTop: '30px' }}>
                  <p><strong>Complaint ID:</strong> {selectedComplaint?.id}</p>
                  <p><strong>Citizen:</strong> {selectedComplaint?.citizen?.fullName || selectedComplaint?.citizen?.username}</p>
                  <p><strong>Subject:</strong> {selectedComplaint?.title}</p>
                  <p><strong>Category:</strong> {selectedComplaint?.category}</p>
                  <p><strong>Priority:</strong> {selectedComplaint?.priority}</p>
                  <p><strong>Status:</strong> {selectedComplaint?.status}</p>
                  <p><strong>Location:</strong> {selectedComplaint?.address}</p>
                  <p><strong>Coordinates:</strong> {selectedComplaint?.latitude}, {selectedComplaint?.longitude}</p>
              </div>
              <div style={{ marginTop: '30px', borderTop: '2px solid #eee', paddingTop: '20px' }}>
                  <h3>DESCRIPTION</h3>
                  <p>{selectedComplaint?.description}</p>
              </div>
              {selectedComplaint?.adminRemarks && (
                  <div style={{ marginTop: '30px', background: '#f8f9fa', padding: '20px', borderRadius: '10px' }}>
                      <h3>OFFICIAL REMARKS</h3>
                      <p>{selectedComplaint?.adminRemarks}</p>
                  </div>
              )}
              <div style={{ marginTop: '40px', textAlign: 'center', color: '#888', fontSize: '12px' }}>
                  <p>Generated by CivicFix AI Core on {new Date().toLocaleString()}</p>
              </div>
          </div>
      </div>
    </motion.div>
  );
}
