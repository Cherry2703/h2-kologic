import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { FiTrendingUp, FiUsers, FiDollarSign, FiActivity } from 'react-icons/fi';

const MiniStat = ({ label, value, icon, color }) => (
  <div className="flex items-center gap-4 p-4 rounded-3xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 shadow-sm transition-all hover:translate-y-[-2px]">
    <div className={`p-3 rounded-2xl bg-${color}-500/10 text-${color}-600`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{label}</p>
      <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{value}</p>
    </div>
  </div>
);

const DashboardAnalytics = () => {
  const [data, setData] = useState({
    totalUsers: 12,
    activeToday: 8,
    monthlyBurn: '₹ 4.5L',
    growth: '+12%'
  });

  const chartData = [
    { name: 'Jan', val: 4000 }, { name: 'Feb', val: 3000 },
    { name: 'Mar', val: 5000 }, { name: 'Apr', val: 4500 },
    { name: 'May', val: 6000 }, { name: 'Jun', val: 5500 },
  ];

  return (
    <div className="glass p-8 rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col gap-8">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full -mr-32 -mt-32"></div>
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 text-center md:text-left">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Organizational Pulse</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time system analytics</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Users" value={data.totalUsers} icon={<FiUsers size={16} />} color="primary" />
          <MiniStat label="Active" value={data.activeToday} icon={<FiActivity size={16} />} color="emerald" />
          <MiniStat label="Payroll" value={data.monthlyBurn} icon={<FiDollarSign size={16} />} color="rose" />
        </div>
      </div>

      <div className="h-[300px] w-full relative z-10 glass rounded-[32px] p-6 bg-slate-950/5">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
           <FiTrendingUp className="text-emerald-500" /> Operational Efficiency <span className="opacity-40 italic">Global Trends</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
            <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)'}} />
            <Area type="monotone" dataKey="val" stroke="#0ea5e9" strokeWidth={5} fillOpacity={1} fill="url(#colorVal)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         <button className="py-4 glass rounded-3xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary-600 transition-all border border-dashed border-slate-200 dark:border-white/10">Download Compliance Report</button>
         <button className="py-4 bg-primary-600 text-white rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-500/20 active:scale-95 transition-all">Launch Advanced BI Tool</button>
      </div>
    </div>
  );
};

export default DashboardAnalytics;
