import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  PlusCircle, 
  User, 
  LogOut, 
  ShieldCheck, 
  Settings,
  Activity,
  Zap,
  Bell
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

export default function Sidebar({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Polling every 30s
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications/unread');
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login', { replace: true });
  };

  const menuItems = [
    { 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      path: user.roles.includes('ROLE_ADMIN') ? '/admin/dashboard' : '/citizen/dashboard',
      show: true 
    },
    { 
      icon: PlusCircle, 
      label: 'Report Issue', 
      path: '/citizen/report',
      show: user.roles.includes('ROLE_CITIZEN')
    },
    { 
      icon: ShieldCheck, 
      label: 'Admin Portal', 
      path: '/admin/dashboard',
      show: user?.roles?.includes('ROLE_ADMIN')
    },
    { 
      icon: User, 
      label: 'My Profile', 
      path: '/profile',
      show: true 
    }
  ];

  return (
    <motion.div 
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      className="w-72 bg-[#0d0e14] border-r border-white/5 min-h-screen fixed left-0 top-0 flex flex-col z-40 shadow-2xl"
    >
      <div className="p-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-neon-gradient rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Zap className="text-white" size={24} fill="currentColor" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-white">Civic<span className="text-purple-500">Fix</span></span>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowDropdown(!showDropdown)} 
            className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-white"
          >
            <Bell size={20} className={notifications.length > 0 ? "animate-pulse text-purple-400" : "text-gray-400"} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#0d0e14] shadow-[0_0_10px_rgba(239,68,68,0.8)]"></span>
            )}
          </button>

          <AnimatePresence>
            {showDropdown && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute left-14 top-0 w-80 glass-card bg-[#0d0e14]/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 backdrop-blur-xl"
              >
                <div className="p-4 border-b border-white/5 bg-white/5">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Notifications</h3>
                </div>
                <div className="max-h-80 overflow-y-auto custom-scrollbar p-2">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="p-3 mb-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors cursor-pointer" onClick={() => markAsRead(n.id)}>
                        <p className="text-xs text-white font-medium mb-1 leading-snug">{n.message}</p>
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-500">
                          <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                          <span className="text-purple-400">Mark Read</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      <div className="flex-1 py-6 px-6 space-y-3">
        {menuItems.filter(i => i.show).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="block"
          >
            <motion.div
              whileHover={{ x: 5 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm ${
                location.pathname === item.path 
                  ? 'bg-neon-gradient text-white shadow-xl shadow-purple-500/20' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} />
              {item.label}
              {location.pathname === item.path && (
                <motion.div 
                  layoutId="activeTab"
                  className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                />
              )}
            </motion.div>
          </Link>
        ))}
      </div>

      <div className="p-8 space-y-6">
        <div className="p-5 glass-card rounded-[2rem] border-white/5 flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg">
            {user.username.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black text-white truncate">{user.username}</p>
            <p className="text-[10px] text-purple-400 font-black uppercase tracking-widest mt-0.5">
               {user.roles[0].replace('ROLE_', '')}
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex items-center gap-3 px-6 py-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-colors w-full font-black text-xs uppercase tracking-widest border border-red-400/20"
        >
          <LogOut size={18} />
          Sign Out
        </motion.button>
      </div>
    </motion.div>
  );
}
