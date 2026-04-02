import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, 
  eachDayOfInterval, isToday, isWeekend 
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiCalendar, FiPlus, FiInfo, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import DateDetailModal from './DateDetailModal';

const CalendarWidget = ({ user }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthData, setMonthData] = useState({
    attendance: [],
    leaves: [],
    holidays: [],
    regularizations: []
  });
  const [selectedDate, setSelectedDate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchMonthData();
    window.addEventListener('hrms-data-refresh', fetchMonthData);
    return () => window.removeEventListener('hrms-data-refresh', fetchMonthData);
  }, [currentDate]);

  const fetchMonthData = async () => {
    try {
      const [attendRes, leaveRes, holidayRes, regRes] = await Promise.all([
        axios.get(`/api/attendance/stats?userId=${user.id}`),
        axios.get('/api/leaves'),
        axios.get('/api/misc/holidays'),
        axios.get('/api/regularization')
      ]);

      setMonthData({
        attendance: attendRes.data.filter(a => a.userId === user.id),
        leaves: leaveRes.data.filter(l => l.userId === user.id && l.status === 'APPROVED'),
        holidays: holidayRes.data,
        regularizations: regRes.data.filter(r => r.userId === user.id && r.status === 'APPROVED')
      });
    } catch (error) {
      console.error('Error fetching calendar data:', error);
    }
  };

  const getDayDetails = (day) => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return {
      attendance: monthData.attendance.find(a => a.date === dayStr),
      leave: monthData.leaves.find(l => dayStr >= l.startDate && dayStr <= l.endDate),
      holiday: monthData.holidays.find(h => h.date === dayStr),
      regularization: monthData.regularizations.find(r => r.date === dayStr)
    };
  };

  const getDayClass = (day) => {
    const details = getDayDetails(day);
    const { attendance, leave, holiday, regularization } = details;

    if (regularization) return 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20';
    if (holiday) return 'bg-rose-500/10 text-rose-600 border border-rose-500/20';
    if (leave) return 'bg-amber-500/10 text-amber-600 border border-amber-500/20';
    if (attendance?.status === 'Present') return 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
    if (isWeekend(day)) return 'bg-slate-100 dark:bg-white/5 text-slate-400 group-hover:opacity-100 opacity-60';
    
    return 'bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-transparent';
  };

  const handleDateClick = (day) => {
    setSelectedDate(day);
    setIsModalOpen(true);
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="glass p-6 sm:p-8 rounded-[40px] h-full flex flex-col shadow-2xl relative overflow-hidden border border-white/20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-2">
            <FiCalendar className="text-primary-500" /> Duty Roster
          </h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
            {format(currentDate, 'MMMM yyyy')}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-3 hover:bg-slate-100 dark:hover:bg-white/10 rounded-2xl transition-all active:scale-95 border border-white/10">
            <FiChevronLeft size={18} />
          </button>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-3 hover:bg-slate-100 dark:hover:bg-white/10 rounded-2xl transition-all active:scale-95 border border-white/10">
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-3 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-center text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest py-2 sm:py-4 border-b border-white/5 mb-1 sm:mb-2 sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10">
            {d}
          </div>
        ))}
        {days.map((day, i) => {
          const isSameMonthDay = isSameMonth(day, monthStart);
          const details = getDayDetails(day);
          return (
            <motion.div
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDateClick(day)}
              className={`min-h-[60px] sm:min-h-[90px] aspect-[1/1.2] flex flex-col items-center justify-start p-2 sm:p-3 rounded-2xl sm:rounded-3xl text-[10px] sm:text-xs font-black cursor-pointer transition-all group ${
                !isSameMonthDay ? 'opacity-10 pointer-events-none' : ''
              } ${getDayClass(day)} ${isToday(day) ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-slate-900 shadow-xl shadow-primary-500/30 grow' : ''}`}
            >
              <span className="leading-none mb-1 sm:mb-2">{format(day, 'd')}</span>
              <div className="flex flex-col gap-1 w-full mt-auto mb-1">
                 {details.holiday && <div className="h-1 sm:h-1.5 w-full bg-rose-500 rounded-full shadow-sm shadow-rose-500/50"></div>}
                 {details.leave && <div className="h-1 sm:h-1.5 w-full bg-amber-500 rounded-full shadow-sm shadow-amber-500/50"></div>}
                 {details.regularization && <div className="h-1 sm:h-1.5 w-full bg-indigo-500 rounded-full shadow-sm shadow-indigo-500/50"></div>}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
        {[
          { label: 'Present', color: 'bg-emerald-500', sub: 'On Duty' },
          { label: 'Leave', color: 'bg-amber-500', sub: 'Approved' },
          { label: 'Office', color: 'bg-indigo-500', sub: 'Regularized' },
          { label: 'Event', color: 'bg-rose-500', sub: 'Holiday' }
        ].map(item => (
          <div key={item.label} className="group cursor-default">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 ${item.color} rounded-full ring-4 ring-white/5`}></div>
              <span className="text-[10px] font-black uppercase text-slate-900 dark:text-white tracking-widest leading-none">{item.label}</span>
            </div>
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1 pl-4 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{item.sub}</p>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <DateDetailModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            date={selectedDate} 
            data={getDayDetails(selectedDate)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarWidget;
