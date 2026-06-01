import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, Tag, MapPin, AlertCircle, User, 
  MessageSquare, ChevronLeft, CheckCircle2, 
  ShieldCheck, Activity, Loader2, Play, Download, Zap, Eye
} from 'lucide-react';
import { generateComplaintPDF } from '../utils/pdfGenerator';
import { toast } from 'react-toastify';

export default function ComplaintDetails() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const { data } = await API.get(`/complaints/${id}`);
        setComplaint(data);
      } catch (error) {
        console.error("Fetch detail error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Data encrypted';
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

  const getStatusStep = (status) => {
    switch(status) {
      case 'SUBMITTED': return 1;
      case 'ASSIGNED': return 2;
      case 'IN_PROGRESS': return 3;
      case 'RESOLVED': return 4;
      default: return 1;
    }
  };

  const handleDownload = () => {
    toast.info("Synthesizing Intelligence Report...");
    generateComplaintPDF(complaint);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full mb-6"
        />
        <p className="text-xl font-black text-purple-400 uppercase tracking-widest animate-pulse">Accessing Data Node</p>
    </div>
  );
  
  if (!complaint) return (
    <div className="p-24 text-center space-y-8">
        <AlertCircle size={80} className="mx-auto text-red-500/20" />
        <h2 className="text-4xl font-black text-white tracking-tighter">Node Not Found</h2>
        <Link 
          to={JSON.parse(localStorage.getItem('user'))?.roles.includes('ROLE_ADMIN') ? '/admin/dashboard' : '/citizen/dashboard'} 
          className="inline-block bg-neon-gradient text-white px-12 py-4 rounded-2xl font-black shadow-2xl"
        >
          Return to Terminal
        </Link>
    </div>
  );

  const currentStep = getStatusStep(complaint.status);
  const mediaBaseUrl = "http://localhost:8081/uploads/";

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto space-y-10 pb-24"
    >
      <div className="flex items-center gap-8">
        <Link to={-1} className="w-14 h-14 bg-white/5 border border-white/5 flex items-center justify-center rounded-2xl shadow-xl hover:border-purple-500/30 transition-all">
          <ChevronLeft size={28} className="text-gray-400" />
        </Link>
        <div className="flex-1 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
             <div className="flex items-center gap-3 mb-2">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-400 bg-purple-400/10 px-3 py-1 rounded-lg border border-purple-500/20">{complaint.category}</span>
                <span className="w-1.5 h-1.5 bg-white/20 rounded-full" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Node ID: {id?.substring(0, 8)}</span>
             </div>
             <h1 className="text-5xl font-black text-white tracking-tighter leading-tight">{complaint.title}</h1>
             <p className="text-slate-400 font-bold text-sm flex items-center gap-2 mt-3 uppercase tracking-widest opacity-80">
                <Clock size={16} className="text-purple-500" /> Logged: <span className="text-white">{formatDate(complaint.createdAt)}</span>
             </p>
          </div>
          <div className="flex gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDownload}
                className="flex items-center gap-3 px-8 py-4 bg-white/[0.05] border border-white/10 rounded-2xl text-xs font-black uppercase tracking-[0.2em] text-white hover:bg-white/[0.1] hover:border-purple-500/50 transition-all shadow-2xl"
              >
                 <Download size={18} className="text-purple-400" /> Intelligence Report
              </motion.button>
              <span className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl border ${
                complaint.status === 'RESOLVED' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-purple-600 border-purple-400 text-white shadow-purple-600/20'
              }`}>
                {complaint.status}
              </span>
          </div>
        </div>
      </div>

      {/* Modern Status Timeline */}
      <div className="glass-card p-12 rounded-[3.5rem] border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <h3 className="text-xl font-black text-white mb-12 flex items-center gap-4 relative z-10">
            <Activity className="text-purple-500" /> Propagation Status
        </h3>
        <div className="relative flex justify-between items-center z-10">
           {/* Timeline Base */}
           <div className="absolute top-7 left-0 w-full h-[2px] bg-white/5 -z-10" />
           <motion.div 
             initial={{ width: 0 }}
             animate={{ width: `${(currentStep - 1) * 33.33}%` }}
             transition={{ duration: 1.5, ease: "easeOut" }}
             className="absolute top-7 left-0 h-[2px] bg-neon-gradient shadow-[0_0_15px_rgba(139,92,246,0.5)] -z-10" 
           />

           {[
             { label: 'Logged', info: 'Signal received' },
             { label: 'Assigned', info: 'Unit deployed' },
             { label: 'Processing', info: 'In maintenance' },
             { label: 'Resolved', info: 'Site secure' }
           ].map((step, idx) => (
             <div key={idx} className="flex flex-col items-center gap-4 relative">
                <motion.div 
                   initial={{ scale: 0.8 }}
                   animate={{ scale: currentStep >= (idx + 1) ? 1.1 : 1 }}
                   className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-700 shadow-2xl ${
                  currentStep >= (idx + 1) ? 'bg-neon-gradient border-purple-400 text-white' : 'bg-[#0d0e14] border-white/5 text-gray-700'
                }`}>
                   {currentStep > (idx + 1) ? <CheckCircle2 size={28} /> : <Zap size={24} fill={currentStep >= (idx+1) ? "currentColor" : "none"} />}
                </motion.div>
                <div className="text-center">
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${currentStep >= (idx + 1) ? 'text-white' : 'text-gray-700'}`}>{step.label}</p>
                    <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest hidden sm:block">{step.info}</p>
                </div>
             </div>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          {/* Detailed Intel Card */}
          <div className="glass-card p-12 rounded-[4rem] border-white/5 space-y-12 relative overflow-hidden" id="complaint-report-content">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-gradient opacity-20" />
            
            <div className="flex flex-wrap gap-5">
              <div className="flex items-center gap-3 bg-purple-500/10 text-purple-400 px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border border-purple-500/20">
                <Tag size={16} /> {complaint.category}
              </div>
              <div className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border ${
                complaint.priority === 'URGENT' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-white/5 text-gray-500 border-white/5'
              }`}>
                <AlertCircle size={16} /> {complaint.priority} PRIORITY
              </div>
              <div className="flex items-center gap-3 bg-blue-500/10 text-blue-400 px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border border-blue-500/20">
                <ShieldCheck size={16} /> SECURE LOG
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-4">
                 <MessageSquare className="text-purple-500" /> Anomaly Description
              </h3>
              <p className="text-gray-400 leading-relaxed text-xl font-medium">{complaint.description}</p>
            </div>

            {complaint.adminRemarks && (
              <motion.div 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-purple-600/5 border border-purple-500/10 p-10 rounded-[3rem] space-y-4"
              >
                <h4 className="text-purple-400 font-black flex items-center gap-3 uppercase text-xs tracking-[0.3em]">
                    <ShieldCheck size={20} /> Official Maintenance Log
                </h4>
                <p className="text-white font-bold leading-relaxed text-lg italic">"{complaint.adminRemarks}"</p>
              </motion.div>
            )}

            {/* Media Core */}
            {complaint.media && complaint.media.length > 0 && (
              <div className="space-y-10 border-t border-white/5 pt-12">
                <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-4">
                   <Eye className="text-purple-500" /> Evidence Core
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {complaint.media.filter(m => m.mediaType.toUpperCase() === 'IMAGE').map(m => (
                    <motion.div 
                        key={m.id} 
                        whileHover={{ scale: 1.02 }}
                        className="rounded-[3rem] overflow-hidden border-8 border-white/5 bg-white/5 shadow-2xl relative aspect-video group"
                    >
                      <img 
                        src={`${mediaBaseUrl}${m.filePath}`} 
                        alt="Evidence" 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                        onError={(e) => { e.target.src = "https://via.placeholder.com/800x600?text=Data+Node+Offline"; }}
                      />
                      <div className="absolute top-5 right-5 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] text-white font-black uppercase tracking-[0.2em] border border-white/10">
                         CAPTURE-IMG
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="space-y-8">
                  {complaint.media.filter(m => m.mediaType.toUpperCase() === 'VIDEO').map(m => (
                    <div key={m.id} className="rounded-[3.5rem] overflow-hidden border-8 border-white/5 bg-[#000] shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
                      <video controls className="w-full max-h-[500px]">
                        <source src={`${mediaBaseUrl}${m.filePath}`} type="video/mp4" />
                      </video>
                      <div className="absolute top-6 right-6 bg-blue-600 px-4 py-1.5 rounded-full text-[10px] text-white font-black uppercase tracking-[0.3em] z-10 shadow-xl">
                         LIVE FEED
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-12">
          {/* Geolocation Node */}
          <div className="glass-card p-10 rounded-[3.5rem] border-white/5 shadow-2xl relative overflow-hidden">
            <h3 className="text-xl font-black text-white mb-8 flex items-center gap-4">
              <MapPin className="text-purple-500" fill="currentColor" /> Geographic Point
            </h3>
            <div className="h-[350px] rounded-[2.5rem] overflow-hidden mb-8 border-4 border-white/5 shadow-inner relative z-10">
              <MapContainer center={[complaint.latitude, complaint.longitude]} zoom={15} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[complaint.latitude, complaint.longitude]} />
              </MapContainer>
            </div>
            <div className="flex gap-4 relative z-10 bg-white/5 p-6 rounded-3xl border border-white/5">
                <MapPin className="text-purple-500 shrink-0" size={20} />
                <p className="text-sm text-gray-400 font-bold leading-relaxed">{complaint.address}</p>
            </div>
          </div>

          {/* AI Intelligence Card */}
          <div className="bg-neon-gradient p-12 rounded-[3.5rem] text-white shadow-2xl shadow-purple-600/20 space-y-10 relative overflow-hidden group">
             <div className="relative z-10">
                <h3 className="text-2xl font-black mb-10 flex items-center gap-4">
                    <Zap fill="currentColor" /> Intel Summary
                </h3>
                <div className="space-y-6">
                   <div className="flex justify-between items-center bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10 group-hover:bg-white/20 transition-all">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Sect. Department</span>
                      <span className="text-sm font-black">{complaint.department || 'Infrastructure Core'}</span>
                   </div>
                   <div className="flex justify-between items-center bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10 group-hover:bg-white/20 transition-all">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">AI Confidence</span>
                      <span className="text-sm font-black">{complaint.aiConfidence || '96%'}</span>
                   </div>
                </div>
                <p className="text-[11px] font-medium opacity-60 mt-10 leading-relaxed italic border-t border-white/10 pt-8">
                   Decrypted by AI Core: This anomaly has been prioritized for {complaint.department || 'the relevant sector'} maintenance based on signal urgency.
                </p>
             </div>
             <ShieldCheck size={240} className="absolute -right-16 -bottom-16 opacity-10 group-hover:scale-110 transition-transform duration-1000" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
