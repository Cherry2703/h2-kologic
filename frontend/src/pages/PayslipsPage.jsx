import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiDownload, FiDollarSign, FiFileText, FiCheckCircle } from 'react-icons/fi';
import { format } from 'date-fns';

const PayslipsPage = () => {
  const { user } = useAuth();
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayslips = async () => {
      try {
        const { data } = await axios.get('/api/payroll/my-payslips');
        setPayslips(data);
      } catch (error) {
        console.error('Error fetching payslips:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayslips();
  }, []);

  const handleDownload = (id) => {
    // Mock download logic
    alert('Generating Secure PDF Payslip...');
  };

  if (loading) return (
    <div className="h-[60vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-2xl">
              <FiDollarSign size={32} />
            </div>
            Earnings & Payslips
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Detailed history of your monthly salary disbursements.</p>
        </div>
        <div className="bg-emerald-500 text-white px-6 py-3 rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center gap-3">
          <FiCheckCircle size={20} />
          <span className="font-bold text-sm tracking-widest uppercase">Verified Employer</span>
        </div>
      </div>

      {/* Salary Overview Card */}
      <div className="glass p-10 rounded-[50px] relative overflow-hidden bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full -mr-20 -mt-20"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Monthly Package</h2>
            <div className="space-y-4">
              <div className="flex justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">Gross Pay</span>
                <span className="font-bold text-slate-900 dark:text-white">₹ 60,000.00</span>
              </div>
              <div className="flex justify-between p-4 bg-rose-500/5 rounded-2xl text-rose-600">
                <span className="font-bold uppercase tracking-widest text-xs">Total Deductions</span>
                <span className="font-bold">₹ 5,000.00</span>
              </div>
              <div className="flex justify-between items-center p-6 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 shadow-inner">
                <span className="text-emerald-700 dark:text-emerald-400 font-black uppercase tracking-[0.2em] text-sm">Take Home (Net)</span>
                <span className="text-4xl font-black text-emerald-600">₹ 55,000.00</span>
              </div>
            </div>
          </div>
          <div className="glass p-8 rounded-[40px] bg-slate-950 text-white flex flex-col justify-center items-center gap-6 shadow-2xl">
             <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
               <FiFileText size={32} />
             </div>
             <div className="text-center">
               <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Bank Details</p>
               <p className="text-xl font-bold mt-2 font-mono">XXXX XXXX 1234</p>
               <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Linked HDFC Bank Account</p>
             </div>
          </div>
        </div>
      </div>

      {/* History Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {payslips.length === 0 ? (
          // Use hardcoded mocks for demo if no data
          [3, 2, 1].map((month) => (
            <motion.div 
              whileHover={{ scale: 1.02 }}
              key={month} 
              className="glass p-6 rounded-3xl group border-b-4 border-b-slate-100 dark:border-b-white/5 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-slate-100 dark:bg-white/10 rounded-xl text-slate-600 dark:text-slate-400">
                  <FiFileText size={24} />
                </div>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">PAID</span>
              </div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">MONTHLY PAYSLIP</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {format(new Date(2026, month - 1), 'MMMM yyyy')}
              </h3>
              <div className="mt-8 flex items-center justify-between">
                <span className="text-lg font-bold text-emerald-600 font-mono">₹ 55,000.00</span>
                <button 
                  onClick={() => handleDownload(month)}
                  className="p-3 bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-500/20 hover:scale-110 active:scale-95 transition-all"
                >
                  <FiDownload size={18} />
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          payslips.map((p) => (
            <motion.div 
              whileHover={{ scale: 1.02 }}
              key={p.id} 
              className="glass p-6 rounded-3xl group border-l-4 border-l-emerald-500 transition-all shadow-xl"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-slate-100 dark:bg-white/10 rounded-xl text-slate-600 dark:text-slate-400">
                   <FiFileText size={24} />
                </div>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">{p.status}</span>
              </div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">MONTHLY PAYSLIP</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {format(new Date(p.year, p.month - 1), 'MMMM yyyy')}
              </h3>
              <div className="mt-8 flex items-center justify-between">
                 <span className="text-lg font-bold text-emerald-600 font-mono">₹ {p.netSalary}</span>
                 <button 
                  onClick={() => handleDownload(p.id)}
                  className="p-3 bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-500/20 hover:scale-110 active:scale-95 transition-all"
                >
                   <FiDownload size={18} />
                 </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default PayslipsPage;
