import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

// Widgets
import AttendanceWidget from '../components/dashboard/AttendanceWidget';
import CalendarWidget from '../components/dashboard/CalendarWidget';
import LeaveStatsWidget from '../components/dashboard/LeaveStatsWidget';
import EventsWidget from '../components/dashboard/EventsWidget';
import TeamWidget from '../components/dashboard/TeamWidget';
import DashboardAnalytics from '../components/dashboard/DashboardAnalytics';
import ApplyModal from '../components/dashboard/ApplyModal';
import HolidayModal from '../components/dashboard/HolidayModal';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiBriefcase, FiCalendar } from 'react-icons/fi';

const Dashboard = () => {
  const { user, isAdmin, isHR, isManager } = useAuth();
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = React.useState(null); // 'apply' | 'holiday' | null

  return (
    <div className="w-full space-y-12 animate-in fade-in duration-1000 pb-24">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 px-2 sm:px-4">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
            System.<span className="text-primary-600">Active</span>('{user?.firstName}')
          </h1>
          <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.4em] pl-1">
            Access Level: <span className="text-primary-500">{user?.role}</span> • NODE_HYD_INT_01
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
           <button 
             onClick={() => setActiveModal('apply')}
             className="px-10 py-4 bg-primary-600 text-white rounded-[32px] flex items-center gap-4 font-black uppercase text-xs tracking-widest shadow-2xl shadow-primary-500/30 active:scale-95 hover:bg-primary-500 transition-all"
           >
              <FiPlus size={20} /> Apply Request
           </button>
           <div className="px-8 py-3 glass rounded-[24px] flex flex-col items-center justify-center border-emerald-500/20">
              <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest leading-none">Security Status</p>
              <p className="text-sm font-bold text-emerald-500 mt-1 uppercase tracking-tighter">Verified_Session</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 px-2 sm:px-4">
        {/* TOP ROW: Core Actions */}
        {/* Attendance (Left Column-esque) */}
        {!isAdmin && (
          <div className="lg:col-span-4 h-full">
            <AttendanceWidget user={user} isAdmin={isAdmin} />
          </div>
        )}

        {/* Central Hub: Calendar & BioStats */}
        {!isAdmin ? (
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <CalendarWidget user={user} />
            <LeaveStatsWidget user={user} isAdmin={isAdmin} />
          </div>
        ) : (
          <div className="lg:col-span-12">
            <DashboardAnalytics /> 
          </div>
        )}

        {/* SECOND ROW: Oversight & Events */}
        {(isManager || isHR) && (
          <div className="lg:col-span-8">
            <TeamWidget user={user} />
          </div>
        )}

        {/* Sidebar-style widgets always on right or bottom */}
        <div className={isAdmin ? "lg:col-span-12" : (isManager || isHR ? "lg:col-span-4" : "lg:col-span-12")}>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
              <EventsWidget />
              {/* Optional secondary analytics for HR in the sidebar area if needed */}
              {isHR && !isAdmin && (
                <div className="hidden lg:block lg:mt-8">
                   <div className="glass p-6 rounded-3xl border-rose-500/20 bg-rose-500/5">
                      <p className="text-[10px] font-black uppercase text-rose-500 tracking-widest mb-4">Urgent: HR Actions</p>
                      <div className="space-y-4">
                        <button className="w-full py-3 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-500/20 active:scale-95 transition-all">New Onboarding</button>
                        <button className="w-full py-3 glass text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-rose-600 transition-colors">Incident Logs</button>
                      </div>
                   </div>
                </div>
              )}
           </div>
        </div>

        {/* HR Dashboard Special Section - Add New Employee / Holiday */}
        {isHR && (
          <div className="lg:col-span-12 mt-12 py-10 border-t border-slate-100 dark:border-white/10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass p-8 rounded-[40px] bg-emerald-500/5 border border-emerald-500/10 hover:shadow-2xl hover:shadow-emerald-500/5 transition-all group">
                   <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase mb-2 italic px-2">Scale Workforce</h4>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6 px-2">Internal Global Recruitment Portal</p>
                   <button 
                     onClick={() => navigate('/employees')}
                     className="w-full py-5 bg-emerald-500 text-white rounded-[32px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                   >
                     <FiBriefcase /> Onboard New Talent
                   </button>
                </div>
                <div className="glass p-8 rounded-[40px] bg-primary-500/5 border border-primary-500/10 hover:shadow-2xl hover:shadow-primary-500/5 transition-all group">
                   <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase mb-2 italic px-2">Define Culture</h4>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6 px-2">Add Holidays & Org-Wide Events</p>
                   <button 
                     onClick={() => setActiveModal('holiday')}
                     className="w-full py-5 bg-primary-600 text-white rounded-[32px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                   >
                     <FiCalendar /> Update Calendar Events
                   </button>
                </div>
             </div>
          </div>
        )}
      </div>

      <ApplyModal isOpen={activeModal === 'apply'} onClose={() => setActiveModal(null)} />
      <HolidayModal isOpen={activeModal === 'holiday'} onClose={() => setActiveModal(null)} />
    </div>
  );
};

export default Dashboard;
