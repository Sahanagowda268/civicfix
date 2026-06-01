import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../services/api';
import { toast } from 'react-toastify';
import { ShieldCheck, Mail, User, Lock, ArrowRight, Loader2, Zap } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("REGISTER_CLICKED");
    setLoading(true);
    try {
      const { data } = await API.post('/auth/signup', formData);
      console.log("REGISTER_RESPONSE", data);
      toast.success('Identity Created Successfully! Redirecting to Terminal...');
      navigate('/login');
    } catch (error) {
      console.error("REGISTER_ERROR", error);
      const message = error.response?.data?.message || 'Signal Interrupted: Registration Failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0b10] px-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-card p-12 rounded-[3.5rem] border-white/5 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <motion.div 
            whileHover={{ rotate: 360 }}
            transition={{ duration: 1 }}
            className="w-20 h-20 bg-neon-gradient rounded-3xl flex items-center justify-center text-white mb-6 shadow-2xl shadow-blue-500/30"
          >
            <ShieldCheck size={40} />
          </motion.div>
          <h2 className="text-4xl font-black text-white tracking-tighter">Identity <span className="neon-text">Node</span></h2>
          <p className="text-gray-500 mt-2 font-bold uppercase tracking-widest text-[10px]">Create your citizen identity</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Identifier</label>
            <div className="relative">
              <User className="absolute left-6 top-5 text-gray-500" size={20} />
              <input
                type="text"
                className="w-full pl-16 pr-6 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white placeholder-gray-700"
                placeholder="Unique Username"
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Secure Email</label>
            <div className="relative">
              <Mail className="absolute left-6 top-5 text-gray-500" size={20} />
              <input
                type="email"
                className="w-full pl-16 pr-6 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white placeholder-gray-700"
                placeholder="citizen@domain.com"
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Access Key</label>
            <div className="relative">
              <Lock className="absolute left-6 top-5 text-gray-500" size={20} />
              <input
                type="password"
                className="w-full pl-16 pr-6 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white placeholder-gray-700"
                placeholder="••••••••"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-neon-gradient text-white py-6 rounded-2xl font-black shadow-2xl shadow-purple-500/20 transition-all flex items-center justify-center gap-4 text-xl disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Zap size={22} fill="currentColor" />}
            {loading ? 'Initializing...' : 'Confirm Identity'}
          </motion.button>
        </form>

        <p className="mt-10 text-center text-gray-600 text-sm font-medium">
          Already linked? <Link to="/login" className="text-purple-500 font-black hover:underline tracking-tight">Access Terminal</Link>
        </p>
      </motion.div>
    </div>
  );
}
