import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSend, FiCalendar, FiClock, FiActivity, FiBriefcase, FiHome, FiAlertCircle } from 'react-icons/fi';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';

const ApplyModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [applyType, setApplyType] = useState('Leave'); // 'Leave', 'Regularization', 'WFH'
  const [formData, setFormData] = useState({
    leaveType: 'Earned',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    regDate: format(new Date(), 'yyyy-MM-dd'),
    startTime: '09:00',
    endTime: '18:00',
    reason: '',
    isHalfDay: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      let endpoint = '';
      let payload = {};

      if (applyType === 'Leave' || applyType === 'WFH') {
        endpoint = '/api/leaves/apply';
        payload = {
          leaveType: applyType === 'WFH' ? 'WFH' : formData.leaveType,
          startDate: formData.startDate,
          endDate: formData.endDate,
          reason: formData.reason,
          totalDays: formData.isHalfDay ? 0.5 : undefined
        };
      } else if (applyType === 'Regularization') {
        // Date Constraint check
        const today = new Date();
        today.setHours(0,0,0,0);
        const selectedDate = new Date(formData.regDate);
        selectedDate.setHours(0,0,0,0);

        if (selectedDate >= today) {
          setError('Regularization is only permitted for past attendance gaps (prior to today).');
          setLoading(false);
          return;
        }

        endpoint = '/api/regularization/request';
        const clockIn = new Date(`${formData.regDate}T${formData.startTime}`);
        const clockOut = new Date(`${formData.regDate}T${formData.endTime}`);
        payload = {
          date: formData.regDate,
          requestedClockIn: clockIn,
          requestedClockOut: clockOut,
          reason: formData.reason
        };
      }

      await axios.post(endpoint, payload);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        window.dispatchEvent(new Event('hrms-data-refresh'));
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting application.');
    } finally {
      setLoading(false);
    }
  };

  const leaveTypes = ['Earned', 'Sick', 'Casual', 'Comp Off', 'Half Day'];
  if (user?.gender === 'Female') leaveTypes.push('Maternity');

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-3xl overflow-y-auto custom-scrollbar">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 30 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        className="w-full max-w-4xl min-h-screen sm:min-h-0 bg-white dark:bg-slate-900 sm:rounded-[48px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] overflow-hidden border border-white/20 relative flex flex-col md:flex-row"
      >
        <button onClick={onClose} className="absolute top-6 right-6 sm:top-10 sm:right-10 p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all z-20">
          <FiX size={24} />
        </button>

        {/* Sidebar Tabs */}
        <div className="md:w-1/3 bg-slate-50 dark:bg-white/5 p-8 sm:p-12 flex flex-col gap-6 border-r border-slate-100 dark:border-white/10 shrink-0">
           <div className="mb-8">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Apply<span className="text-primary-600">.</span></h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 pl-1">Protocol Initialization</p>
           </div>
           
           <div className="flex flex-col gap-3">
             {[
               { id: 'Leave', icon: <FiBriefcase />, label: 'Leave' },
               { id: 'Regularization', icon: <FiActivity />, label: 'Regularize' },
               { id: 'WFH', icon: <FiHome />, label: 'Remote / WFH' }
             ].map(tab => (
               <button
                  key={tab.id}
                  onClick={() => { setApplyType(tab.id); setError(''); }}
                  className={`flex items-center gap-4 px-6 py-5 rounded-3xl text-[11px] font-black uppercase tracking-widest transition-all ${
                    applyType === tab.id 
                    ? 'bg-primary-600 text-white shadow-2xl shadow-primary-500/40 translate-x-2' 
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-white'
                  }`}
               >
                 <span className="text-lg">{tab.icon}</span> {tab.label}
               </button>
             ))}
           </div>

           <div className="mt-auto hidden md:block opacity-40">
              <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Security Clearance: LEVEL_03</p>
              <div className="w-full h-1 bg-slate-200 dark:bg-white/10 rounded-full mt-2 overflow-hidden">
                 <div className="w-1/3 h-full bg-primary-500"></div>
              </div>
           </div>
        </div>

        {/* Form Content */}
        <div className="md:w-2/3 p-8 sm:p-12 overflow-y-auto">
          {success ? (
            <div className="h-full flex flex-col items-center justify-center text-center animate-in zoom-in duration-500">
               <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white mb-6 shadow-2xl shadow-emerald-500/40">
                 <FiSend size={32} />
               </div>
               <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic">Request Transmitted</h3>
               <p className="text-xs text-slate-500 font-bold uppercase mt-2">Forwarded to reporting authority</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-[10px] font-black uppercase tracking-widest">
                  <FiAlertCircle size={16} /> {error}
                </div>
              )}

              <div className="space-y-6">
                {applyType === 'Leave' && (
                  <>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Leave Category</label>
                       <div className="grid grid-cols-2 gap-2">
                          {leaveTypes.map(type => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setFormData({...formData, leaveType: type})}
                              className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                                formData.leaveType === type 
                                ? 'bg-primary-600 border-primary-600 text-white' 
                                : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 hover:border-primary-500/50'
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                       </div>
                    </div>
                    <div className="flex flex-col gap-4 p-6 bg-slate-50 dark:bg-white/5 rounded-[32px] border border-white/5">
                        <label className="flex items-center gap-3 cursor-pointer group">
                           <div className="relative">
                             <input 
                               type="checkbox" 
                               className="sr-only peer" 
                               checked={formData.isHalfDay} 
                               onChange={e => setFormData({...formData, isHalfDay: e.target.checked})} 
                             />
                             <div className="w-12 h-7 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:bg-primary-500 transition-all border-2 border-transparent peer-focus:border-primary-500/50"></div>
                             <div className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-all peer-checked:translate-x-5 shadow-sm"></div>
                           </div>
                           <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-primary-500 transition-colors">Apply as Half-Day session</span>
                        </label>
                    </div>
                  </>
                )}

                {(applyType === 'Leave' || applyType === 'WFH') ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Terminal Start</label>
                      <input 
                        type="date" 
                        className="w-full input-field" 
                        value={formData.startDate}
                        onChange={e => setFormData({...formData, startDate: e.target.value})}
                        required 
                      />
                    </div>
                    {!formData.isHalfDay && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Terminal End</label>
                        <input 
                          type="date" 
                          className="w-full input-field" 
                          value={formData.endDate}
                          onChange={e => setFormData({...formData, endDate: e.target.value})}
                          required 
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Gap Date</label>
                      <input 
                        type="date" 
                        className="w-full input-field" 
                        max={format(new Date(Date.now() - 86400000), 'yyyy-MM-dd')}
                        value={formData.regDate}
                        onChange={e => setFormData({...formData, regDate: e.target.value})}
                        required 
                      />
                      <p className="text-[9px] font-bold text-amber-500 uppercase tracking-widest ml-4 italic opacity-60">* Regularization only permitted for past dates.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Sync Start</label>
                        <input 
                          type="time" 
                          className="w-full input-field" 
                          value={formData.startTime}
                          onChange={e => setFormData({...formData, startTime: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Sync End</label>
                        <input 
                          type="time" 
                          className="w-full input-field" 
                          value={formData.endTime}
                          onChange={e => setFormData({...formData, endTime: e.target.value})}
                          required 
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Protocol Rationale</label>
                  <textarea 
                    className="w-full input-field min-h-[140px] resize-none leading-relaxed" 
                    placeholder="Provide detailed operational justification..."
                    value={formData.reason}
                    onChange={e => setFormData({...formData, reason: e.target.value})}
                    required 
                  />
                </div>
              </div>

              <div className="pt-8 flex flex-col items-center">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-5 bg-primary-600 hover:bg-primary-500 text-white rounded-[32px] font-black uppercase tracking-[0.3em] text-[11px] shadow-2xl shadow-primary-500/30 flex items-center justify-center gap-4 active:scale-95 transition-all disabled:opacity-50"
                >
                  {loading ? 'Transmitting Data...' : <><FiSend size={18} /> Confirm Transmission</>}
                </button>
                <p className="mt-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">Action will be logged in global audit trail</p>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ApplyModal;
