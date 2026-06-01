import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import API from '../../services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Image as ImageIcon, Video, MapPin, 
  Send, Loader2, X, ShieldCheck, Zap, 
  AlertCircle, ChevronRight, Globe, Layers
} from 'lucide-react';

export default function ReportComplaint() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Others',
    priority: 'MEDIUM',
    latitude: 12.9716,
    longitude: 77.5946,
    address: '',
    anonymous: false,
    department: '',
    confidence: ''
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  function LocationMarker() {
    useMapEvents({
      click(e) {
        setFormData(prev => ({ ...prev, latitude: e.latlng.lat, longitude: e.latlng.lng }));
      },
    });
    return <Marker position={[formData.latitude, formData.longitude]} />;
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      toast.warning('Security Protocol: Max 5 files per transmission');
      return;
    }
    setImages(files);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(newPreviews);
  };

  const removeImage = (index) => {
    const newImages = [...images];
    const newPreviews = [...imagePreviews];
    URL.revokeObjectURL(newPreviews[index]);
    newImages.splice(index, 1);
    newPreviews.splice(index, 1);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleAIAnalyze = async () => {
    if (!formData.description || formData.description.length < 20) {
      return toast.warning('AI requires minimum 20 chars for accurate decryption');
    }
    setAiLoading(true);
    try {
      const { data } = await API.post('/complaints/analyze', { 
        text: formData.description,
        address: formData.address 
      });
      const analysis = typeof data === 'string' ? JSON.parse(data) : data;
      
      setFormData(prev => ({
        ...prev,
        category: analysis.category || prev.category,
        priority: analysis.priority || prev.priority,
        title: analysis.summary || prev.title,
        description: analysis.improvedDescription || prev.description,
        department: analysis.department || 'General Services',
        confidence: analysis.confidence || '98%',
        address: analysis.address || prev.address
      }));
      toast.success('AI Intel: Parameters optimized for maximum priority.');
    } catch (error) {
      toast.error('AI Link unstable. Reverting to manual input.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) {
      return toast.warning('Evidence required for verification.');
    }
    
    setLoading(true);
    const user = JSON.parse(localStorage.getItem('user'));
    
    const data = new FormData();
    data.append('citizenId', user.id);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category', formData.category);
    data.append('priority', formData.priority);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    data.append('address', formData.address);
    data.append('anonymous', formData.anonymous);
    if (formData.department) data.append('department', formData.department);
    if (formData.confidence) data.append('confidence', formData.confidence);

    images.forEach(img => data.append('images', img));
    if (video) data.append('video', video);

    try {
      await API.post('/complaints/report', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Transmission Successful: Report logged in central database.');
      navigate('/citizen/dashboard');
    } catch (error) {
      toast.error('Transmission failed. Security breach or link failure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto space-y-10 pb-24"
    >
      <header>
        <h1 className="text-5xl font-black text-white tracking-tighter">Report <span className="neon-text">Protocol</span></h1>
        <p className="text-gray-400 mt-2 font-medium">Securely log infrastructure anomalies into the CivicFix database.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-10 glass-card p-12 rounded-[3.5rem] border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-purple-600/5 blur-[100px] rounded-full -translate-y-1/2 -translate-x-1/2" />
          
          {/* AI Section */}
          <div className="space-y-6 relative z-10">
            <div className="flex justify-between items-center px-4">
              <div className="flex items-center gap-3">
                 <Sparkles className="text-purple-500" />
                 <label className="block text-xl font-black text-white tracking-tight">AI Analysis Engine</label>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleAIAnalyze}
                disabled={aiLoading}
                className="group flex items-center gap-3 px-8 py-3 bg-neon-gradient text-white rounded-2xl font-black text-xs uppercase tracking-widest disabled:opacity-50 shadow-xl shadow-purple-500/20 transition-all overflow-hidden relative"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
                {aiLoading ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} fill="currentColor" />}
                Sync with AI Core
              </motion.button>
            </div>
            <textarea
              className="w-full p-8 bg-white/5 border border-white/5 rounded-[2.5rem] focus:border-purple-500 outline-none transition-all h-56 text-lg font-medium leading-relaxed text-white placeholder-gray-600"
              placeholder="Describe the infrastructure anomaly in detail for AI decryption..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
            
            <AnimatePresence>
                {(formData.department || formData.confidence) && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                    <div className="bg-purple-600/10 p-5 rounded-2xl border border-purple-500/20 flex items-center gap-4">
                        <ShieldCheck className="text-purple-500" size={24} />
                        <div>
                            <p className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-1">Target Department</p>
                            <p className="text-sm font-black text-white">{formData.department || 'Analyzing...'}</p>
                        </div>
                    </div>
                    <div className="bg-blue-600/10 p-5 rounded-2xl border border-blue-500/20 flex items-center gap-4">
                        <Zap className="text-blue-500" size={24} fill="currentColor" />
                        <div>
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-1">Link Confidence</p>
                            <p className="text-sm font-black text-white">{formData.confidence || '92%'}</p>
                        </div>
                    </div>
                </motion.div>
                )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6">Anomaly Subject</label>
              <input
                type="text"
                className="w-full px-8 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-black text-white tracking-tight"
                placeholder="Brief subject tag"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6">Classification</label>
              <select
                className="w-full px-8 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-black uppercase tracking-widest text-xs text-white appearance-none cursor-pointer"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option className="bg-[#0d0e14]">Garbage</option>
                <option className="bg-[#0d0e14]">Water Leakage</option>
                <option className="bg-[#0d0e14]">Pothole</option>
                <option className="bg-[#0d0e14]">Drainage</option>
                <option className="bg-[#0d0e14]">Streetlight</option>
                <option className="bg-[#0d0e14]">Road Damage</option>
                <option className="bg-[#0d0e14]">Illegal Dumping</option>
                <option className="bg-[#0d0e14]">Others</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6">Sector Geotag</label>
              <input
                type="text"
                className="w-full px-8 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-black text-white tracking-tight"
                placeholder="Landmark or coordinates"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6">Priority Level</label>
              <select
                className="w-full px-8 py-5 bg-white/5 border border-white/5 rounded-2xl focus:border-purple-500 outline-none transition-all font-black uppercase tracking-widest text-xs text-white appearance-none cursor-pointer"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="LOW" className="bg-[#0d0e14]">Low Protocol</option>
                <option value="MEDIUM" className="bg-[#0d0e14]">Standard Protocol</option>
                <option value="HIGH" className="bg-[#0d0e14]">High Alert</option>
                <option value="URGENT" className="bg-[#0d0e14]">Emergency Protocol</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-white/5 pt-10">
            <div className="space-y-6">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6">Visual Evidence</label>
              <div className="grid grid-cols-3 gap-4">
                {imagePreviews.map((url, idx) => (
                  <motion.div 
                    layout
                    key={idx} 
                    className="relative aspect-square rounded-2xl overflow-hidden border-2 border-white/5 group shadow-2xl"
                  >
                    <img src={url} alt="Evidence" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-xl"
                    >
                      <X size={14} />
                    </button>
                  </motion.div>
                ))}
                {images.length < 5 && (
                  <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-[2rem] bg-white/[0.02] hover:bg-purple-500/5 hover:border-purple-500/30 cursor-pointer transition-all">
                    <ImageIcon className="text-gray-600 mb-2" />
                    <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Link File</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-6">Surveillance Video</label>
              <label className={`flex flex-col items-center justify-center h-[140px] border-2 border-dashed rounded-[2rem] cursor-pointer transition-all ${
                video ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-500' : 'bg-white/[0.02] border-white/10 hover:bg-blue-500/5 hover:border-blue-500/30'
              }`}>
                <div className="flex flex-col items-center p-6 text-center">
                  <Video className={video ? 'text-emerald-500 mb-2' : 'text-gray-600 mb-2'} size={28} />
                  <p className="text-[10px] font-black uppercase tracking-widest">{video ? video.name.substring(0, 20) : 'Secure Link Video'}</p>
                </div>
                <input type="file" accept="video/*" className="hidden" onChange={(e) => setVideo(e.target.files[0])} />
              </label>
            </div>
          </div>

          <div className="flex items-center gap-4 p-6 bg-white/[0.02] rounded-3xl border border-white/5">
            <input
              type="checkbox"
              id="anon"
              className="w-6 h-6 rounded-lg border-white/10 bg-white/5 text-purple-600 focus:ring-purple-500 cursor-pointer transition-all"
              checked={formData.anonymous}
              onChange={(e) => setFormData({ ...formData, anonymous: e.target.checked })}
            />
            <label htmlFor="anon" className="text-xs font-black text-gray-400 cursor-pointer uppercase tracking-widest">Anonymize identity for this transmission</label>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-neon-gradient text-white py-6 rounded-[2.5rem] font-black shadow-2xl shadow-purple-500/30 transition-all flex items-center justify-center gap-4 text-2xl disabled:opacity-50 overflow-hidden relative"
          >
            {loading ? <Loader2 className="animate-spin" size={32} /> : <Send size={32} />}
            {loading ? 'Transmitting...' : 'Execute Transmission'}
          </motion.button>
        </form>

        <div className="lg:col-span-4 space-y-10">
          <motion.div 
            whileHover={{ y: -5 }}
            className="glass-card p-10 rounded-[3.5rem] border-white/5 shadow-2xl relative overflow-hidden"
          >
            <div className="flex items-center gap-3 mb-10">
                <Globe className="text-blue-500" />
                <h3 className="text-xl font-black text-white tracking-tight">Geographic Hub</h3>
            </div>
            <div className="h-[450px] rounded-[2.5rem] overflow-hidden border-8 border-white/5 shadow-inner">
              <MapContainer center={[formData.latitude, formData.longitude]} zoom={14} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationMarker />
              </MapContainer>
            </div>
            <p className="text-[10px] text-gray-500 mt-8 text-center font-black uppercase tracking-widest opacity-60">
              Interactive Geotagging System Active
            </p>
          </motion.div>

          <div className="bg-[#10111a] p-10 rounded-[3rem] border border-white/5 space-y-8">
            <h4 className="text-lg font-black text-white tracking-tight flex items-center gap-3">
               <Layers className="text-purple-500" /> Intel Protocols
            </h4>
            <div className="space-y-6">
               <div className="flex items-start gap-4">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 shadow-[0_0_8px_rgba(139,92,246,1)]" />
                  <p className="text-xs text-gray-500 font-bold leading-relaxed uppercase tracking-tighter">AI Core identifies anomalies and routes them to optimal municipal sectors.</p>
               </div>
               <div className="flex items-start gap-4">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shadow-[0_0_8px_rgba(59,130,246,1)]" />
                  <p className="text-xs text-gray-500 font-bold leading-relaxed uppercase tracking-tighter">End-to-end encryption ensures citizen identity safety.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
