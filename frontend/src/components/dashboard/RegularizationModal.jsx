import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiClock, FiCalendar, FiSend, FiAlertCircle } from 'react-icons/fi';
import axios from 'axios';
import { format } from 'date-fns';

const RegularizationModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '09:00',
    endTime: '18:00',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Combining date and time for requestedClockIn/Out
      const clockIn = new Date(`${formData.date}T${formData.startTime}`);
      const clockOut = new Date(`${formData.date}T${formData.endTime}`);

      await axios.post('/api/regularization/request', {
        date: formData.date,
        requestedClockIn: clockIn,
        requestedClockOut: clockOut,
        reason: formData.reason
      });

      window.dispatchEvent(new Event('hrms-data-refresh'));
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting regularization request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl p-10 border border-white/20 relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-rose-500 transition-colors">
          <FiX size={20} />
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Regularize</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Attendance Adjustment Ledger</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-[10px] font-black uppercase tracking-widest">
            <FiAlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Target Date</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-slate-400">
                <FiCalendar />
              </span>
              <input 
                type="date" 
                className="input-field py-4 pl-12" 
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Clock In</label>
              <input 
                type="time" 
                className="input-field py-4" 
                value={formData.startTime}
                onChange={e => setFormData({...formData, startTime: e.target.value})}
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Clock Out</label>
              <input 
                type="time" 
                className="input-field py-4" 
                value={formData.endTime}
                onChange={e => setFormData({...formData, endTime: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Reason for Adjustment</label>
            <textarea 
              className="input-field py-4 min-h-[100px] resize-none" 
              placeholder="Ex: Technical issues with biometric / Weekend work deployment..."
              value={formData.reason}
              onChange={e => setFormData({...formData, reason: e.target.value})}
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-indigo-600 text-white rounded-[32px] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-indigo-500/30 flex items-center justify-center gap-3 active:scale-95 transition-all"
          >
            {loading ? 'Processing...' : <><FiSend /> Transmit Request</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default RegularizationModal;
