import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, 
  eachDayOfInterval, isToday 
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiCalendar, FiPlus, FiInfo, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const CalendarPage = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthData, setMonthData] = useState({
    attendance: [],
    leaves: [],
    holidays: [],
    events: []
  });
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchMonthData();
  }, [currentDate]);

  const fetchMonthData = async () => {
    try {
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      
      // In a real app, these would be filtered by month on the backend
      const [attendRes, leaveRes, holidayRes, eventRes] = await Promise.all([
        axios.get(`/api/attendance/stats?userId=${user.id}`), // Needs filter
        axios.get('/api/leaves'), // Needs filter
        axios.get('/api/misc/holidays'),
        axios.get('/api/misc/events')
      ]);

      setMonthData({
        attendance: attendRes.data.filter(a => a.userId === user.id),
        leaves: leaveRes.data.filter(l => l.userId === user.id),
        holidays: holidayRes.data,
        events: eventRes.data
      });
    } catch (error) {
      console.error('Error fetching calendar data:', error);
    }
  };

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <FiCalendar className="text-primary-500" /> Organization Calendar
        </h1>
        <p className="text-slate-500 mt-1 uppercase tracking-widest text-xs font-bold">
          {format(currentDate, 'MMMM yyyy')}
        </p>
      </div>
      <div className="flex items-center gap-2 bg-white dark:bg-white/5 p-1 rounded-xl glass">
        <button 
          onClick={() => setCurrentDate(subMonths(currentDate, 1))}
          className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors text-slate-600 dark:text-slate-400"
        >
          <FiChevronLeft size={20} />
        </button>
        <button 
          onClick={() => setCurrentDate(new Date())}
          className="px-4 py-2 text-sm font-bold text-primary-600 dark:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"
        >
          Today
        </button>
        <button 
          onClick={() => setCurrentDate(addMonths(currentDate, 1))}
          className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors text-slate-600 dark:text-slate-400"
        >
          <FiChevronRight size={20} />
        </button>
      </div>
    </div>
  );

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-4">
        {days.map(day => (
          <div key={day} className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest py-2">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = 'd';
    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, dateFormat);
        const cloneDay = day;
        
        // Find events for this day
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayAttendance = monthData.attendance.find(a => a.date === dayStr);
        const dayLeave = monthData.leaves.find(l => 
          l.status === 'APPROVED' && 
          dayStr >= l.startDate && 
          dayStr <= l.endDate
        );
        const dayHoliday = monthData.holidays.find(h => h.date === dayStr);

        days.push(
          <div
            key={day}
            className={`relative h-24 sm:h-32 border-r border-b border-slate-100 dark:border-white/5 p-2 transition-all cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 ${
              !isSameMonth(day, monthStart) ? 'bg-slate-50/50 dark:bg-transparent opacity-30 shadow-none pointer-events-none' : ''
            }`}
            onClick={() => setSelectedDate(cloneDay)}
          >
            <span className={`text-sm font-bold ${
              isToday(day) 
              ? 'w-8 h-8 flex items-center justify-center bg-primary-500 text-white rounded-full shadow-lg shadow-primary-500/30' 
              : 'text-slate-500 dark:text-slate-400'
            }`}>
              {formattedDate}
            </span>

            <div className="mt-2 space-y-1">
              {dayHoliday && (
                <div className="text-[10px] sm:text-xs bg-rose-500/10 text-rose-600 dark:text-rose-400 py-1 px-2 rounded-md font-bold truncate">
                  Holiday: {dayHoliday.name}
                </div>
              )}
              {dayAttendance && (
                <div className={`text-[10px] sm:text-xs py-1 px-2 rounded-md font-bold truncate flex items-center gap-1 ${
                  dayAttendance.status === 'Present' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600'
                }`}>
                  {dayAttendance.status === 'Present' ? <FiCheckCircle /> : <FiXCircle />}
                  {dayAttendance.status}
                </div>
              )}
              {dayLeave && (
                <div className="text-[10px] sm:text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 py-1 px-2 rounded-md font-bold truncate">
                  L: {dayLeave.leaveType}
                </div>
              )}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="glass rounded-3xl overflow-hidden border dark:border-white/10 shadow-xl">{rows}</div>;
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-1000 pb-12">
      {renderHeader()}
      {renderDays()}
      {renderCells()}

      {/* Legend */}
      <div className="mt-8 flex flex-wrap gap-6 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Public Holiday</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Present</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Leave / WFH</span>
        </div>
      </div>

      {/* Date Detail Modal / Popup */}
      <AnimatePresence>
        {selectedDate && (
           <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md">
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-white/20"
             >
               <div className="bg-primary-600 p-6 flex items-center justify-between">
                 <h2 className="text-white text-xl font-bold">{format(selectedDate, 'EEEE, d MMMM yyyy')}</h2>
                 <button onClick={() => setSelectedDate(null)} className="text-white/80 hover:text-white transition-colors">
                   <FiPlus className="rotate-45" size={28} />
                 </button>
               </div>
               
               <div className="p-8 space-y-6">
                 <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Occasions</h3>
                    {monthData.holidays.filter(h => h.date === format(selectedDate, 'yyyy-MM-dd')).length > 0 ? (
                      monthData.holidays.filter(h => h.date === format(selectedDate, 'yyyy-MM-dd')).map(h => (
                        <div key={h.id} className="p-4 bg-rose-500/10 text-rose-600 rounded-2xl flex items-center gap-3">
                          <FiInfo size={20} />
                          <p className="font-bold">{h.name}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-400 text-sm italic">No special occasions today.</p>
                    )}
                 </div>

                 <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-white/5">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Work Status</h3>
                    <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-bold text-slate-500">Attendance</span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Present</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                         <span>Clock In: --:-- --</span>
                         <span>Clock Out: --:-- --</span>
                      </div>
                    </div>
                    <button className="w-full btn-primary py-3 flex items-center justify-center gap-2">
                       Request Regularization
                    </button>
                 </div>
               </div>
             </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarPage;
