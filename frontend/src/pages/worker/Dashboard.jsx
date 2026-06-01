import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { toast } from 'react-toastify';
import { ClipboardCheck, Play, CheckCircle, Upload, Loader2, MapPin, Calendar, CheckCircle2 } from 'lucide-react';

export default function WorkerDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const { data } = await API.get(`/worker/assignments/${user.id}`);
      setAssignments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    }
  };

  const updateStatus = async (assignmentId, status, proofFile = null) => {
    setLoading(true);
    const data = new FormData();
    data.append('assignmentId', assignmentId);
    data.append('status', status);
    if (proofFile) data.append('proof', proofFile);

    try {
      await API.post('/worker/update-progress', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(`Status updated to ${status}`);
      fetchAssignments();
    } catch (error) {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date unavailable';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      <header>
        <h1 className="text-4xl font-black text-white tracking-tight">Worker Portal</h1>
        <p className="text-gray-400 font-medium mt-1">Hello, {user.username}. Here are your assigned civic maintenance tasks.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {assignments.length === 0 ? (
          <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border-4 border-dashed border-gray-100 shadow-inner">
            <ClipboardCheck size={80} className="mx-auto text-gray-200 mb-6" />
            <p className="text-gray-400 text-xl font-black uppercase tracking-widest">No active assignments</p>
          </div>
        ) : (
          assignments.map((a) => (
            <div key={a.id} className="glass-card p-8 rounded-[2.5rem] space-y-8 flex flex-col justify-between group hover:border-blue-500/40 transition-all duration-300 transform hover:-translate-y-1">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    a.status === 'RESOLVED' ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white'
                  }`}>
                    {a.status}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <Calendar size={12} /> {formatDate(a.assignedAt)}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-2xl font-black text-white leading-tight group-hover:text-blue-400 transition-colors">{a.complaint.title}</h3>
                  <p className="text-sm text-gray-400 mt-3 font-medium line-clamp-3 leading-relaxed">{a.complaint.description}</p>
                  
                  <div className="mt-6 flex gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                    <MapPin className="text-red-500 shrink-0" size={18} />
                    <span className="text-xs font-bold text-gray-400 leading-snug">{a.complaint.address}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                {a.status === 'ASSIGNED' && (
                  <button
                    disabled={loading}
                    onClick={() => updateStatus(a.id, 'IN_PROGRESS')}
                    className="w-full bg-gray-900 text-white py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 hover:bg-blue-600 shadow-xl shadow-gray-100 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : <Play size={20} fill="currentColor" />} 
                    Begin Task
                  </button>
                )}
                
                {a.status === 'IN_PROGRESS' && (
                  <div className="space-y-4">
                    <label className="flex items-center justify-center gap-3 w-full py-5 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-[2rem] cursor-pointer hover:bg-indigo-100 transition-all group/upload">
                      <Upload size={22} className="text-indigo-600 group-hover/upload:scale-110 transition-transform" />
                      <span className="text-sm font-black text-indigo-700 uppercase tracking-widest">Upload Work Proof</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => updateStatus(a.id, 'RESOLVED', e.target.files[0])} 
                      />
                    </label>
                    <button
                      disabled={loading}
                      onClick={() => updateStatus(a.id, 'RESOLVED')}
                      className="w-full bg-emerald-500 text-white py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 hover:bg-emerald-600 shadow-xl shadow-emerald-50 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin" /> : <CheckCircle size={22} />}
                      Complete Task
                    </button>
                  </div>
                )}

                {a.status === 'RESOLVED' && (
                  <div className="w-full py-5 bg-emerald-50 border-2 border-emerald-100 text-emerald-700 rounded-[2rem] font-black flex items-center justify-center gap-3 text-lg">
                    <CheckCircle2 size={24} /> Task Verified
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
