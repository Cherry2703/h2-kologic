import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  FiPieChart, FiBarChart2, FiTrendingUp, FiActivity, 
  FiUserCheck, FiUserX, FiCalendar, FiDollarSign 
} from 'react-icons/fi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';

const AnalyticsCard = ({ title, value, icon, color, subtitle }) => (
  <div className="glass p-8 rounded-3xl relative overflow-hidden">
    <div className={`absolute top-0 left-0 w-2 h-full bg-${color}-500/30`}></div>
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1">
        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{title}</p>
        <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">{value}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-2 font-medium opacity-80">{subtitle}</p>}
      </div>
      <div className={`p-4 bg-${color}-500/10 text-${color}-600 dark:text-${color}-400 rounded-2xl`}>
        {icon}
      </div>
    </div>
  </div>
);

const AdminAnalyticsPage = () => {
  const { isAdmin } = useAuth();
  const [data, setData] = useState({
    totalEmployees: 156,
    activeEmployees: 142,
    presentToday: 134,
    leavesPending: 8,
    monthlyExpense: '₹ 12.4L',
    turnover: '2.4%'
  });

  const attendanceData = [
    { name: 'Mon', present: 145, absent: 11, leave: 0 },
    { name: 'Tue', present: 142, absent: 12, leave: 2 },
    { name: 'Wed', present: 138, absent: 14, leave: 4 },
    { name: 'Thu', present: 144, absent: 10, leave: 2 },
    { name: 'Fri', present: 140, absent: 12, leave: 4 },
    { name: 'Sat', present: 45, absent: 111, leave: 0 },
  ];

  const departmentData = [
    { name: 'Engineering', value: 64 },
    { name: 'HR', value: 12 },
    { name: 'Sales', value: 38 },
    { name: 'Marketing', value: 24 },
    { name: 'Support', value: 18 },
  ];

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'];

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-1000 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <FiActivity className="text-primary-500" /> Executive Analytics
          </h1>
          <p className="text-slate-500 mt-1 uppercase tracking-widest text-[11px] font-bold">Organization Performance & Insights</p>
        </div>
        <div className="flex gap-2">
           <button className="glass py-2 px-4 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-primary-600 transition-colors">Download Annual Report</button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnalyticsCard title="Total Headcount" value={data.totalEmployees} subtitle="12 NEW JOINERS THIS MONTH" icon={<FiUsers size={28} />} color="primary" />
        <AnalyticsCard title="Daily Attendance" value={`${data.presentToday}/${data.activeEmployees}`} subtitle="94.3% AVG. ATTENDANCE RATE" icon={<FiUserCheck size={28} />} color="emerald" />
        <AnalyticsCard title="Payroll Disbursement" value={data.monthlyExpense} subtitle="₹ 1.2L INCREASE VS LAST MONTH" icon={<FiDollarSign size={28} />} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Attendance Distribution */}
        <div className="glass p-8 rounded-[40px] shadow-2xl shadow-primary-500/5">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <FiBarChart2 className="text-primary-500" /> Attendance Distribution
            </h2>
            <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary-500"></div> Present</span>
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Absent</span>
            </div>
          </div>
          <div className="h-[350px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={attendanceData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} dy={15} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                 <Tooltip 
                  cursor={{fill: 'rgba(0,0,0,0.02)'}}
                  contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', background: '#fff'}}
                 />
                 <Bar dataKey="present" fill="#0ea5e9" radius={[10, 10, 0, 0]} barSize={25} />
                 <Bar dataKey="absent" fill="#f43f5e" radius={[10, 10, 0, 0]} barSize={25} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Workforce by Department */}
        <div className="glass p-8 rounded-[40px] shadow-2xl shadow-primary-500/5">
           <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-3">
              <FiPieChart className="text-emerald-500" /> Workforce by Department
            </h2>
            <div className="h-[350px] flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={8} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}}
                  />
                  <Legend 
                    layout="vertical" 
                    verticalAlign="middle" 
                    align="right" 
                    wrapperStyle={{paddingLeft: '20px', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase'}} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Hiring Trends */}
      <div className="glass p-8 rounded-[40px] shadow-2xl shadow-primary-500/5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-3">
            <FiTrendingUp className="text-amber-500" /> Organizational Growth (Hiring Trends)
          </h2>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[
                  { month: 'Jan', count: 120 }, { month: 'Feb', count: 125 }, { month: 'Mar', count: 130 },
                  { month: 'Apr', count: 128 }, { month: 'May', count: 135 }, { month: 'Jun', count: 142 },
                  { month: 'Jul', count: 156 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}}
                  />
                  <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={5} dot={{r: 6, fill: '#8b5cf6', strokeWidth: 4, stroke: '#fff'}} />
                </LineChart>
             </ResponsiveContainer>
          </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
