import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiFileText, FiDownload, FiDollarSign, FiTrendingUp, FiCreditCard, FiArrowRight, FiPlus } from 'react-icons/fi';
import { format } from 'date-fns';

const PayrollPage = () => {
  const { user, isHR, isAdmin } = useAuth();
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPayslips();
  }, []);

  const fetchPayslips = async () => {
    try {
      const { data } = await axios.get('/api/payroll/my-payslips');
      setPayslips(data);
    } catch (error) {
      console.error('Error fetching payslips:', error);
    }
  };

  const handleDownload = (id) => {
    // Mock download logic
    alert('Downloading payslip PDF...');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <FiDollarSign className="text-emerald-500" /> Payroll & Payslips
          </h1>
          <p className="text-slate-500 mt-1">View your salary components and download monthly payslips.</p>
        </div>
        {(isHR || isAdmin) && (
          <button className="btn-primary px-8 flex items-center gap-2">
            <FiPlus /> Manage All Payroll
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Salary Breakdown Card */}
        <div className="lg:col-span-1 glass p-8 rounded-3xl relative overflow-hidden h-fit">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16"></div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Current Salary Structure</h2>
          
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-white/5">
              <span className="text-sm text-slate-500 font-medium">Basic Salary</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">₹ 45,000.00</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-white/5">
              <span className="text-sm text-slate-500 font-medium">Allowances (HRA, DA, TA)</span>
              <span className="text-lg font-bold text-emerald-500">+ ₹ 15,000.00</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-white/5">
              <span className="text-sm text-slate-500 font-medium">Deductions (PF, Tax)</span>
              <span className="text-lg font-bold text-rose-500">- ₹ 5,000.00</span>
            </div>
            <div className="pt-4 flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Monthly Net Salary</span>
                <span className="text-3xl font-extrabold text-primary-600 dark:text-primary-400 font-serif">₹ 55,000.00</span>
              </div>
              <div className="p-4 bg-primary-500/10 text-primary-600 rounded-2xl shadow-inner shadow-primary-500/10">
                <FiCreditCard size={28} />
              </div>
            </div>
          </div>
          
          <div className="mt-8 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl text-xs text-slate-500 leading-relaxed italic border border-slate-100 dark:border-white/10">
            Note: The salary structure depends on your current designation and contract. Contact HR if you have any questions regarding your payout.
          </div>
        </div>

        {/* Payslips List */}
        <div className="lg:col-span-2 glass rounded-3xl overflow-hidden shadow-xl border dark:border-white/10 h-fit">
          <div className="p-6 border-b dark:border-white/10 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <FiFileText /> Payout History
            </h2>
            <div className="flex items-center gap-2">
               <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Year:</span>
               <select className="bg-transparent text-sm font-bold text-slate-900 dark:text-white outline-none">
                 <option>2026</option>
                 <option>2025</option>
               </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-white/5">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Month & Year</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Net Amount</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {payslips.length === 0 ? (
                  // Mocking data if no entries in DB yet for clean UI
                  [
                    { id: 1, month: 3, year: 2026, amount: '55,000.00', status: 'PAID' },
                    { id: 2, month: 2, year: 2026, amount: '55,000.00', status: 'PAID' },
                    { id: 3, month: 1, year: 2026, amount: '55,000.00', status: 'PAID' },
                  ].map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-5">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {format(new Date(p.year, p.month - 1), 'MMMM yyyy')}
                        </p>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-lg font-bold text-emerald-600">₹ {p.amount}</span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-4 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button 
                          onClick={() => handleDownload(p.id)}
                          className="btn-primary py-2 px-4 text-xs flex items-center gap-2 float-right opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <FiDownload /> Download PDF
                        </button>
                      </td>
                    </tr>
                  ))
                ) : payslips.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {format(new Date(p.year, p.month - 1), 'MMMM yyyy')}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-lg font-bold text-emerald-600">₹ {p.netSalary}</span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-4 py-1 rounded-full text-[10px] font-bold ${
                        p.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button 
                        onClick={() => handleDownload(p.id)}
                        className="btn-primary py-2 px-4 text-xs flex items-center gap-2 float-right opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiDownload /> Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-white/5 text-center">
            <button className="text-sm font-bold text-primary-600 hover:underline flex items-center gap-2 mx-auto">
              Request past year records <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayrollPage;
