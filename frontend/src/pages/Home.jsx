import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, MapPin, BarChart3, Zap, Sparkles, Globe, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0b10] text-white selection:bg-purple-500/30 overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Navbar */}
      <nav className="flex items-center justify-between px-12 py-8 sticky top-0 z-50 backdrop-blur-xl border-b border-white/5">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-3xl font-black flex items-center gap-4 tracking-tighter"
        >
          <div className="w-10 h-10 bg-neon-gradient rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
             <Zap size={24} fill="currentColor" />
          </div>
          Civic<span className="text-purple-500">Fix</span>
        </motion.div>
        
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex items-center gap-10"
        >
          <Link to="/login" className="text-sm font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors">Login</Link>
          <Link to="/register" className="bg-white text-black px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5">
            Get Started
          </Link>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <header className="px-12 py-32 flex flex-col items-center text-center relative z-10">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-flex items-center gap-2 px-6 py-2 bg-white/5 rounded-full border border-white/10 mb-8 backdrop-blur-md"
        >
          <Sparkles className="text-purple-500" size={16} />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-400">Next-Gen Urban Governance</span>
        </motion.div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-8xl font-black tracking-tighter leading-[0.9] mb-8"
        >
          Smart City. <br />
          <span className="neon-text">Better Living.</span>
        </motion.h1>

        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-gray-500 max-w-3xl mb-12 font-medium leading-relaxed"
        >
          Empowering citizens to report and resolve civic issues with AI-powered intelligence, real-time geofencing, and automated municipal routing.
        </motion.p>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-6"
        >
          <Link to="/register" className="group relative bg-neon-gradient text-white px-12 py-6 rounded-3xl text-xl font-black shadow-2xl shadow-purple-500/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-4 overflow-hidden">
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
            Report Anomaly <ArrowRight />
          </Link>
          <Link to="/login" className="bg-white/5 border border-white/10 text-white px-12 py-6 rounded-3xl text-xl font-black hover:bg-white/10 transition-all backdrop-blur-md">
            Admin Terminal
          </Link>
        </motion.div>
      </header>

      {/* Features Grid */}
      <section className="px-12 py-32 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
        {[
          { 
            icon: Globe, 
            title: 'Live Tracking', 
            desc: 'Real-time synchronization with municipal maintenance units.',
            gradient: 'from-blue-600 to-cyan-500' 
          },
          { 
            icon: Zap, 
            title: 'AI Intelligence', 
            desc: 'Gemini 1.5 Pro powered decryption for automated triage.',
            gradient: 'from-purple-600 to-indigo-500' 
          },
          { 
            icon: BarChart3, 
            title: 'Analytics Core', 
            desc: 'Advanced data-driven insights for urban planning.',
            gradient: 'from-emerald-600 to-teal-500' 
          }
        ].map((f, i) => (
          <motion.div
            key={i}
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group glass-card p-10 rounded-[3.5rem] border-white/5 hover:border-purple-500/30 transition-all shadow-2xl"
          >
            <div className={`w-16 h-16 bg-gradient-to-br ${f.gradient} rounded-2xl flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform duration-500`}>
              <f.icon className="text-white" size={32} />
            </div>
            <h3 className="text-3xl font-black mb-4 tracking-tighter text-white">{f.title}</h3>
            <p className="text-gray-500 font-medium leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Footer Glow */}
      <div className="h-64 relative">
         <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
         <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-purple-500/5 to-transparent" />
      </div>
    </div>
  );
}
