import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiClock, FiCamera, FiInfo, FiCheckCircle, FiFlag, FiUser, FiXCircle } from 'react-icons/fi';
import { format, parseISO } from 'date-fns';

const DateDetailModal = ({ isOpen, onClose, date, data }) => {
  if (!isOpen || !date) return null;

  const { attendance, leave, holiday, regularization } = data;
  const dateStr = format(date, 'MMMM do, yyyy');

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl relative overflow-hidden border border-white/20"
      >
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 p-2 glass rounded-xl text-slate-400 hover:text-rose-500 transition-colors z-20"
        >
          <FiX size={20} />
        </button>

        <div className="p-10 space-y-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Day Summary</h2>
            <p className="text-xs font-bold text-primary-500 uppercase tracking-widest">{dateStr}</p>
          </div>

          <div className="space-y-6">
            {/* Holiday Section */}
            {holiday && (
              <div className="p-5 rounded-3xl bg-rose-500/10 border border-rose-500/10 flex items-center gap-4">
                <div className="p-3 bg-rose-500 text-white rounded-xl shadow-lg shadow-rose-500/20">
                  <FiFlag size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Public Holiday</p>
                  <p className="font-bold text-slate-900 dark:text-white mt-0.5">{holiday.name}</p>
                </div>
              </div>
            )}

            {/* Attendance Section */}
            {attendance && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <FiClock className="text-emerald-500" />
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">Session Data</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-white/5 border border-white/10 group">
                    <img src={`/api/uploads/${attendance.clockInImage.split('/').pop()}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="in" />
                    <div className="absolute top-2 left-2 px-2 py-1 bg-emerald-500/80 rounded-lg text-[8px] font-black text-white uppercase tracking-widest leading-none">IN AT {format(new Date(attendance.clockIn), 'hh:mm a')}</div>
                  </div>
                  {attendance.clockOut && (
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-white/5 border border-white/10 group">
                      <img src={`/api/uploads/${attendance.clockOutImage.split('/').pop()}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="out" />
                      <div className="absolute top-2 left-2 px-2 py-1 bg-rose-500/80 rounded-lg text-[8px] font-black text-white uppercase tracking-widest leading-none">OUT AT {format(new Date(attendance.clockOut), 'hh:mm a')}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Leave Section */}
            {leave && (
              <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/10 space-y-4">
                 <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Authorized Leave</p>
                      <p className="font-bold text-slate-900 dark:text-white mt-1 text-lg">{leave.leaveType}</p>
                    </div>
                    <div className="p-3 bg-amber-500 text-white rounded-xl shadow-lg">
                      <FiCheckCircle size={20} />
                    </div>
                 </div>
                 <div className="flex items-center gap-3 pt-3 border-t border-amber-500/20">
                    <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600 font-bold text-xs uppercase">
                       {leave.ApprovedBy?.firstName[0]}{leave.ApprovedBy?.lastName[0]}
                    </div>
                    <p className="text-[10px] font-medium text-slate-500">Approved by <span className="font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">{leave.ApprovedBy?.firstName} {leave.ApprovedBy?.lastName}</span></p>
                 </div>
              </div>
            )}

            {/* Regularization Section */}
            {regularization && (
              <div className="p-5 rounded-3xl bg-indigo-500/10 border border-indigo-500/10 flex items-center gap-4">
                <div className="p-3 bg-indigo-500 text-white rounded-xl">
                  <FiInfo size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Regularization {regularization.status}</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">Shift Log: {format(new Date(regularization.requestedClockIn), 'hh:mm a')} - {format(new Date(regularization.requestedClockOut), 'hh:mm a')}</p>
                </div>
              </div>
            )}

            {!attendance && !leave && !holiday && !regularization && (
              <div className="py-12 text-center opacity-40">
                 <FiXCircle size={48} className="mx-auto mb-4 text-slate-400" />
                 <p className="text-sm font-black uppercase tracking-widest">No Activity Records Found</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DateDetailModal;
