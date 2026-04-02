import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCalendar, FiSend, FiAlertCircle, FiPlusCircle } from 'react-icons/fi';
import axios from 'axios';
import { format } from 'date-fns';

const HolidayModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: 'Public Holiday'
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
      await axios.post('/api/misc/holidays', formData);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        window.dispatchEvent(new Event('hrms-data-refresh'));
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding holiday.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xl">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl p-10 border border-white/20 relative"
      >
        <button onClick={onClose} className="absolute top-8 right-8 p-2 text-slate-400 hover:text-rose-500 transition-colors">
          <FiX size={20} />
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
             <FiPlusCircle className="text-primary-600" /> Define Day
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Global Calendar Modification</p>
        </div>

        {success ? (
          <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in duration-500">
             <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white mb-4 shadow-xl shadow-emerald-500/30">
               <FiSend size={24} />
             </div>
             <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic">Holiday Registered</h3>
             <p className="text-[10px] text-slate-500 font-bold uppercase mt-2 tracking-widest">Broadcasting to all nodes...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-[10px] font-black uppercase tracking-widest">
                <FiAlertCircle size={16} /> {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Holiday Title</label>
              <input 
                type="text" 
                className="input-field py-4" 
                placeholder="Ex: Independence Day / Annual Shutdown"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Selected Date</label>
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

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Administrative Note</label>
              <textarea 
                className="input-field py-4 min-h-[100px] resize-none" 
                placeholder="Brief description of the event..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-5 bg-primary-600 text-white rounded-[32px] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-primary-500/30 flex items-center justify-center gap-3 active:scale-95 transition-all"
            >
              {loading ? 'Processing...' : <><FiSend /> Update organization</>}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default HolidayModal;
