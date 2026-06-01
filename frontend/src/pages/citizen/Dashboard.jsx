import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Clock, CheckCircle2, AlertTriangle, Loader2, MapPin, ChevronRight, Zap, TrendingUp, Users, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

export default function CitizenDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : null;

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchHistory = async () => {
      try {
        setError(null);
        const { data } = await API.get(`/complaints/history/${user.id}`);
        setComplaints(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
        setError("Network connection unstable or session expired. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user?.id]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Date unavailable';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full mb-6"
        />
        <p className="text-xl font-black text-purple-400 animate-pulse tracking-widest uppercase">Initializing Interface</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-10 text-center">
        <div className="w-24 h-24 bg-red-500/10 rounded-[2rem] flex items-center justify-center text-red-500 mb-8 border border-red-500/20">
            <AlertTriangle size={48} />
        </div>
        <h2 className="text-3xl font-black text-white mb-4 tracking-tighter">Connection Interrupted</h2>
        <p className="text-gray-500 font-medium max-w-md mb-10 leading-relaxed">{error}</p>
        <button 
            onClick={() => window.location.reload()}
            className="px-10 py-4 bg-white text-black rounded-2xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
        >
            Retry Connection
        </button>
      </div>
    );
  }

  const safeComplaints = Array.isArray(complaints) ? complaints : [];

  const stats = [
    { label: 'Total Reports', count: safeComplaints.length, icon: FileText, gradient: 'from-purple-600 to-indigo-700', shadow: 'shadow-purple-500/20' },
    { label: 'In Progress', count: safeComplaints.filter(c => c?.status === 'IN_PROGRESS' || c?.status === 'ASSIGNED').length, icon: Clock, gradient: 'from-blue-600 to-cyan-600', shadow: 'shadow-blue-500/20' },
    { label: 'Resolved', count: safeComplaints.filter(c => c?.status === 'RESOLVED').length, icon: CheckCircle2, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-12 pb-24"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div variants={item}>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-2">
            Citizen <span className="neon-text">Dashboard</span>
          </h1>
          <p className="text-gray-400 font-medium text-lg">System Active: Monitoring <span className="text-purple-400 font-bold">{safeComplaints.length}</span> reports in your jurisdiction.</p>
        </motion.div>
        <motion.div variants={item}>
          <Link to="/citizen/report" className="group relative px-10 py-4 bg-neon-gradient rounded-2xl font-black text-white shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3 overflow-hidden">
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <Zap size={20} fill="currentColor" />
            Report New Issue
          </Link>
        </motion.div>
      </header>

      {/* Modern Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((s, idx) => (
          <motion.div 
            key={s.label}
            variants={item}
            whileHover={{ y: -5 }}
            className={`relative overflow-hidden bg-gradient-to-br ${s.gradient} p-10 rounded-[2.5rem] shadow-2xl ${s.shadow} text-white group cursor-default`}
          >
            <div className="relative z-10">
                <s.icon size={36} className="mb-6 opacity-80" />
                <p className="text-xs font-black opacity-70 uppercase tracking-[0.2em] mb-2">{s.label}</p>
                <div className="flex items-baseline gap-2">
                    <p className="text-5xl font-black tracking-tighter">{s.count}</p>
                    <TrendingUp size={16} className="text-white/60" />
                </div>
            </div>
            <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
                <s.icon size={160} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Neon Map Section */}
        <motion.div 
          variants={item}
          className="lg:col-span-7 p-1 rounded-[3.5rem] bg-gradient-to-br from-purple-500/20 to-blue-500/20 relative group"
        >
          <div className="absolute inset-0 bg-purple-500/5 blur-3xl rounded-full group-hover:bg-purple-500/10 transition-all" />
          <div className="bg-[#0d0e14] rounded-[3.4rem] p-4 relative overflow-hidden h-[550px] border border-white/5 shadow-2xl">
            <div className="absolute top-10 left-10 z-[1000] glass-card px-6 py-3 rounded-2xl border-white/10 flex items-center gap-3 backdrop-blur-xl">
               <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
               <h3 className="text-xs font-black text-white uppercase tracking-widest">
                  Live System Intelligence
               </h3>
            </div>
            <MapContainer center={[12.9716, 77.5946]} zoom={12} style={{ height: '100%', width: '100%', borderRadius: '2.5rem' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {safeComplaints.filter(c => c?.latitude && c?.longitude).map(c => (
                <Marker key={c.id} position={[c.latitude, c.longitude]}>
                  <Popup className="custom-popup">
                    <div className="p-5 space-y-4 min-w-[280px] bg-[#0f172a]">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase text-purple-400 bg-purple-400/10 px-3 py-1.5 rounded-lg border border-purple-400/20">{c?.category}</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                            <Clock size={12} /> {formatDate(c?.createdAt).split(',')[0]}
                        </div>
                      </div>
                      <h4 className="font-bold text-white text-lg leading-tight tracking-tight">{c?.title}</h4>
                      <Link to={`/complaint/${c?.id}`} className="w-full bg-neon-gradient text-white py-3.5 rounded-xl text-center text-xs font-black uppercase tracking-widest block hover:scale-[1.02] transition-all shadow-lg shadow-purple-600/20">Operational Details</Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </motion.div>

        {/* Premium Activity Stream */}
        <motion.div 
          variants={item}
          className="lg:col-span-5 flex flex-col gap-8"
        >
          <div className="flex justify-between items-center px-4">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-500 border border-purple-500/20">
                    <Activity size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-white tracking-tighter">Activity Stream</h2>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Real-time status updates</p>
                </div>
            </div>
            <Link to="/profile" className="text-xs font-black text-purple-400 uppercase tracking-[0.2em] hover:text-purple-300 transition-colors bg-purple-500/5 px-4 py-2 rounded-xl border border-purple-500/10">Archive</Link>
          </div>
          
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
            <AnimatePresence mode="popLayout">
                {safeComplaints.length === 0 ? (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass-card rounded-[2.5rem] p-16 text-center border-dashed border-white/5"
                >
                    <FileText size={56} className="mx-auto text-white/5 mb-6" />
                    <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-xs">No active records in jurisdiction</p>
                </motion.div>
                ) : (
                [...safeComplaints].reverse().map(c => (
                    <motion.div
                        key={c.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        variants={item}
                        whileHover={{ x: 5, scale: 1.02 }}
                        className="group"
                    >
                        <Link to={`/complaint/${c.id}`}>
                            <div className="glass-card p-6 rounded-[2.5rem] border-white/5 flex items-center gap-6 group-hover:border-purple-500/40 transition-all duration-300 relative overflow-hidden bg-[#0d0e14]/30 hover:shadow-xl hover:scale-105">
                                <div
                                  className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-2xl ${
                                    c?.status === 'RESOLVED'
                                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                      : c?.status === 'SUBMITTED'
                                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  }`}
                                >
                                    <Zap size={24} fill="currentColor" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-200">{c?.category}</span>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{formatDate(c?.createdAt).split(',')[0]}</span>
                                    </div>
                                    <p className="font-black text-white text-lg group-hover:text-purple-300 transition-colors tracking-tight truncate pr-4">{c?.title}</p>
                                    <div className="flex items-center gap-3 mt-4">
                                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] border ${
                                            c?.status === 'RESOLVED' ? 'bg-emerald-600/30 border-emerald-600/40 text-emerald-100' : 
                                            c?.status === 'SUBMITTED' ? 'bg-purple-600/30 border-purple-600/40 text-purple-100' : 'bg-amber-600/30 border-amber-600/40 text-amber-100'
                                        }`}>
                                            {c?.status}
                                        </span>
                                        <div className="w-1.5 h-1.5 bg-white/10 rounded-full" />
                                        <p className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{c?.priority} PRIORITY</p>
                                    </div>
                                </div>
                                <div className="p-3 bg-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0 border border-purple-500/20 shadow-xl">
                                    <ChevronRight size={20} className="text-purple-400" />
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))
                )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
