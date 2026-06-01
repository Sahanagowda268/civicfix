import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../services/api';
import { toast } from 'react-toastify';
import { Lock, User, Zap, Loader2 } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Clear any existing session to prevent role-switching conflicts
  React.useEffect(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("LOGIN_CLICKED");
    
    try {
      setLoading(true);
      const { data } = await API.post('/auth/signin', { username, password });
      
      console.log("LOGIN_RESPONSE", data);

      // Robust Role Extraction
      const roles = data.roles || [];
      const normalizedRoles = roles.map(role => 
        typeof role === 'string' ? role : (role.name || role.authority || 'ROLE_CITIZEN')
      );
      const primaryRole = normalizedRoles[0] || 'ROLE_CITIZEN';
      
      console.log("NORMALIZED_ROLES", normalizedRoles);
      console.log("PRIMARY_ROLE_DETECTED", primaryRole);

      // Create storage object with normalized roles
      const userData = { ...data, roles: normalizedRoles };

      // Store credentials
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('role', primaryRole);

      toast.success('Access Granted. Welcome back.');
      
      // Immediate Navigation based on normalized primary role
      if (primaryRole === 'ROLE_ADMIN') {
        console.log("NAVIGATION_TRIGGERED", "/admin/dashboard");
        navigate('/admin/dashboard', { replace: true });
      } else if (primaryRole === 'ROLE_WORKER') {
        console.log("NAVIGATION_TRIGGERED", "/worker/dashboard");
        navigate('/worker/dashboard', { replace: true });
      } else {
        console.log("NAVIGATION_TRIGGERED", "/citizen/dashboard");
        navigate('/citizen/dashboard', { replace: true });
      }
    } catch (error) {
      console.error("LOGIN_ERROR", error);
      const msg = error.response?.data?.message || 'Identity Verification Failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0b10] px-4 relative overflow-hidden">
      {/* Decorative Glow - pointer-events-none ensures it doesn't block clicks */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none z-0" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-card p-12 rounded-[3.5rem] border-white/5 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-neon-gradient rounded-3xl flex items-center justify-center text-white mb-6 shadow-2xl">
            <Zap size={40} fill="currentColor" />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tighter">System <span className="neon-text">Access</span></h2>
          <p className="text-gray-500 mt-2 font-bold uppercase tracking-widest text-[10px]">Verify your citizen credentials</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-20">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-4">Identifier</label>
            <div className="relative">
              <User className="absolute left-6 top-5 text-gray-500" size={20} />
              <input
                type="text"
                autoComplete="username"
                className="w-full pl-16 pr-6 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white placeholder-gray-700 relative z-30"
                placeholder="Username or Email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
                autoComplete="current-password"
                className="w-full pl-16 pr-6 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-white placeholder-gray-700 relative z-30"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neon-gradient text-white py-6 rounded-2xl font-black shadow-2xl transition-all flex items-center justify-center gap-4 text-xl relative z-30 active:scale-95"
            style={{ cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? <Loader2 className="animate-spin" /> : <Zap size={22} fill="currentColor" />}
            {loading ? 'Authenticating...' : 'Establish Link'}
          </button>
        </form>

        <p className="mt-10 text-center text-gray-600 text-sm font-medium relative z-20">
          New operative? <Link to="/register" className="text-purple-500 font-black hover:underline tracking-tight">Register identity</Link>
        </p>
      </motion.div>
    </div>
  );
}