import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiArrowRight, FiCheck, FiSettings, FiBriefcase, FiUmbrella } from 'react-icons/fi';
import RegularizationModal from './RegularizationModal';

const StatItem = ({ label, value, color }) => (
  <div className={`p-6 rounded-[32px] bg-${color}-500/5 border border-${color}-500/20 hover:border-${color}-500 transition-all group relative overflow-hidden h-full flex flex-col justify-between`}>
    <div className={`absolute -top-4 -right-4 w-12 h-12 bg-${color}-500/10 rounded-full blur-xl group-hover:scale-150 transition-transform`}></div>
    <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.15em] mb-4 group-hover:text-slate-600 dark:group-hover:text-slate-300 leading-none">
       {label} <span className="opacity-40 italic">Balance</span>
    </p>
    <div className="flex items-center justify-between">
      <h4 className={`text-3xl font-black text-${color}-600 dark:text-${color}-400 italic`}>{value}</h4>
      <div className={`w-10 h-10 rounded-2xl bg-${color}-500/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity`}>
        <FiCheck className={`text-${color}-500`} size={18} />
      </div>
    </div>
  </div>
);

const LeaveStatsWidget = ({ user, isAdmin }) => {
  const [balances, setBalances] = useState(null);

  useEffect(() => {
    fetchBalances();
  }, []);

  const fetchBalances = async () => {
    try {
      const { data } = await axios.get('/api/users/profile');
      setBalances(data.LeaveBalance);
    } catch (error) {
      console.error('Error fetching balances:', error);
    }
  };


  if (isAdmin) return null;

  return (
    <div className="glass p-10 rounded-[48px] h-full flex flex-col justify-between shadow-2xl relative overflow-hidden border border-white/20">
      <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full -mr-20 -mt-20"></div>
      
      <div>
        <div className="flex items-center justify-between mb-10">
           <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">My Entitlements</h3>
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Global Assets</p>
              </div>
           </div>
           <div className="flex gap-2">
              <div className="p-4 bg-primary-500/10 text-primary-600 rounded-2xl shadow-inner group-hover:bg-primary-500 group-hover:text-white transition-all">
                 <FiUmbrella size={24} />
              </div>
           </div>
        </div>

        {balances ? (
          <div className="grid grid-cols-2 gap-6">
             <StatItem label="Earned" value={balances.earned_leave} color="primary" />
             <StatItem label="Medical" value={balances.sick_leave} color="rose" />
             <StatItem label="Casual" value={balances.casual_leave} color="amber" />
             <StatItem label="WFH/WF" value={balances.wfh_days} color="emerald" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 animate-pulse">
             {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-100 dark:bg-white/5 rounded-[32px]"></div>)}
          </div>
        )}
      </div>

      <div className="mt-10">
         <button className="w-full py-5 text-[10px] font-black uppercase text-slate-500 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-[32px] hover:border-primary-500 hover:text-primary-600 transition-all flex items-center justify-center gap-2 group">
            Audit Request History <FiArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
         </button>
      </div>

    </div>
  );
};

export default LeaveStatsWidget;
