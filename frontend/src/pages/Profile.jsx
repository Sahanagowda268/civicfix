import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { 
  User, Mail, Phone, MapPin, Shield, Camera, 
  CheckCircle2, FileText, Clock, ChevronRight, 
  Save, Loader2, Zap, Package
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Profile() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [profileData, setProfileData] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);

  useEffect(() => {
    if (user && user.id) {
        fetchProfile();
        fetchComplaints();
    } else {
        setLoading(false);
    }
  }, [user?.id]);

  const fetchProfile = async () => {
    if (!user?.id) return;
    try {
      const { data } = await API.get(`/users/${user.id}`);
      setProfileData(data);
    } catch (error) {
      console.error("Profile fetch error:", error);
    }
  };

  const fetchComplaints = async () => {
    if (!user?.id) return;
    try {
      const { data } = await API.get(`/complaints/history/${user.id}`);
      setComplaints(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Complaints history error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.post('/users/update', profileData);
      setProfileData(data);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPhotoUploading(true);
    const formData = new FormData();
    formData.append('id', user.id);
    formData.append('photo', file);

    try {
      const { data } = await API.post('/users/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfileData(prev => ({ ...prev, profilePhoto: data.photoPath }));
      toast.success("Photo uploaded!");
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setPhotoUploading(false);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  if (loading || !profileData) return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <Loader2 className="animate-spin text-purple-500" size={48} />
    </div>
  );

  const stats = [
    { label: 'Submitted', count: complaints.length, icon: FileText, color: 'purple' },
    { label: 'Resolved', count: complaints.filter(c => c.status === 'RESOLVED').length, icon: CheckCircle2, color: 'emerald' },
    { label: 'Pending', count: complaints.filter(c => c.status !== 'RESOLVED').length, icon: Clock, color: 'amber' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-12 pb-24"
    >
      <header className="flex items-center gap-6">
        <div className="w-16 h-16 bg-neon-gradient rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-purple-500/20">
          <User className="text-white" size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter">Citizen <span className="neon-text">Profile</span></h1>
          <p className="text-gray-500 font-medium mt-1">Manage your identity and track your civic contributions.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Profile Info Card */}
        <div className="lg:col-span-8 space-y-10">
          <div className="glass-card p-10 rounded-[3.5rem] border-white/5 space-y-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
            
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="relative group">
                <div className="w-40 h-40 rounded-[2.5rem] overflow-hidden border-4 border-purple-500/20 shadow-2xl relative">
                  {profileData.profilePhoto ? (
                    <img src={`http://localhost:8081/uploads/${profileData.profilePhoto}`} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-500">
                      <User size={64} />
                    </div>
                  )}
                  {photoUploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Loader2 className="animate-spin text-white" />
                    </div>
                  )}
                </div>
                <label className="absolute -bottom-2 -right-2 bg-purple-600 p-3 rounded-2xl text-white shadow-xl cursor-pointer hover:scale-110 active:scale-95 transition-all">
                  <Camera size={20} />
                  <input type="file" className="hidden" onChange={handlePhotoUpload} accept="image/*" />
                </label>
              </div>

              <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl font-black text-white tracking-tight">{profileData.fullName || profileData.username}</h2>
                <p className="text-purple-400 font-black uppercase tracking-[0.2em] text-xs mt-1">Citizen ID: {profileData.citizenId || 'N/A'}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-6">
                   <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl text-xs font-bold text-gray-400">
                      <Mail size={14} /> {profileData.email}
                   </div>
                   <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl text-xs font-bold text-gray-400">
                      <Phone size={14} /> {profileData.phone || 'Add Phone'}
                   </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-white/5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Full Legal Name</label>
                <input 
                  className="w-full p-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white"
                  value={profileData.fullName || ''}
                  onChange={(e) => setProfileData({...profileData, fullName: e.target.value})}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Phone Number</label>
                <input 
                  className="w-full p-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white"
                  value={profileData.phone || ''}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  placeholder="+91 00000 00000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Permanent Address</label>
                <input 
                  className="w-full p-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white"
                  value={profileData.address || ''}
                  onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                  placeholder="Street, City, State"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Government ID / Citizen ID</label>
                <input 
                  className="w-full p-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white"
                  value={profileData.citizenId || ''}
                  onChange={(e) => setProfileData({...profileData, citizenId: e.target.value})}
                  placeholder="UID-XXXX-XXXX"
                />
              </div>
              <div className="md:col-span-2 pt-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={saving}
                  className="w-full bg-neon-gradient text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-purple-500/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="animate-spin" /> : <Save size={22} />}
                  Save Identity Profile
                </motion.button>
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3 px-4">
               <Package className="text-purple-500" size={24} />
               <h3 className="text-2xl font-black text-white tracking-tighter">My History</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {complaints.length === 0 ? (
                 <div className="md:col-span-2 glass-card p-12 text-center rounded-[2.5rem] border-dashed border-white/5">
                    <p className="text-gray-500 font-bold italic text-sm">You haven't submitted any reports yet.</p>
                 </div>
               ) : (
                 complaints.map(c => (
                   <Link key={c.id} to={`/complaint/${c.id}`} className="group">
                     <div className="glass-card p-6 rounded-[2rem] border-white/5 group-hover:border-purple-500/30 transition-all flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-purple-400">
                           <Zap size={20} fill="currentColor" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-sm font-black text-white truncate">{c.title}</p>
                           <p className="text-[10px] text-gray-500 font-bold mt-1">{formatDate(c.createdAt)} • {c.status}</p>
                        </div>
                        <ChevronRight size={18} className="text-gray-700 group-hover:text-purple-500 transition-colors" />
                     </div>
                   </Link>
                 ))
               )}
            </div>
          </div>
        </div>

        {/* Sidebar Stats */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-neon-gradient p-10 rounded-[3rem] text-white shadow-2xl shadow-purple-500/20 relative overflow-hidden group">
              <div className="relative z-10 space-y-10">
                 <h3 className="text-xl font-black flex items-center gap-3">
                    <Zap fill="currentColor" /> Civic Impact
                 </h3>
                 <div className="space-y-6">
                    {stats.map(s => (
                       <div key={s.label} className="flex justify-between items-center bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10">
                          <div className="flex items-center gap-3">
                             <s.icon size={20} />
                             <span className="text-xs font-black uppercase tracking-widest">{s.label}</span>
                          </div>
                          <span className="text-3xl font-black">{s.count}</span>
                       </div>
                    ))}
                 </div>
                 <p className="text-[11px] font-medium opacity-60 leading-relaxed italic">
                    Your contributions help us build a more responsive and transparent city infrastructure. Keep up the great work!
                 </p>
              </div>
              <Shield size={200} className="absolute -right-12 -bottom-12 opacity-10 group-hover:scale-110 transition-transform duration-700" />
           </div>

           <div className="glass-card p-10 rounded-[3rem] border-white/5 space-y-6">
              <h4 className="text-lg font-black text-white tracking-tight">Security Check</h4>
              <div className="space-y-4">
                 <div className="flex items-center gap-4 p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                    <CheckCircle2 className="text-emerald-500" size={20} />
                    <div>
                       <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Account Verified</p>
                       <p className="text-[11px] text-gray-500 font-bold">Your identity is secured.</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 p-4 bg-purple-500/5 rounded-2xl border border-purple-500/10">
                    <Shield className="text-purple-500" size={20} />
                    <div>
                       <p className="text-[10px] font-black text-purple-500 uppercase tracking-widest">Two-Factor Auth</p>
                       <p className="text-[11px] text-gray-500 font-bold">Enabled via Email.</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
