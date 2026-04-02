import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiFileText, FiPlus, FiChevronDown, FiCheckCircle, 
  FiXCircle, FiClock, FiCalendar, FiArrowRight 
} from 'react-icons/fi';
import { format } from 'date-fns';

const LeaveBalanceCard = ({ title, balance, color }) => (
  <div className="glass p-6 rounded-2xl border-b-4 border-b-slate-100 dark:border-b-white/5 relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/10 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150`}></div>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
    <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{balance}</h3>
    <p className="text-[10px] mt-2 text-slate-400 font-medium italic">Available balance</p>
  </div>
);

const LeavesPage = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [balances, setBalances] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'Earned',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaves();
    fetchBalances();
  }, []);

  const fetchLeaves = async () => {
    try {
      const { data } = await axios.get('/api/leaves');
      setLeaves(data.filter(l => l.userId === user.id));
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const fetchBalances = async () => {
    try {
      const { data } = await axios.get('/api/users/profile');
      setBalances(data.LeaveBalance);
    } catch (error) {
      console.error('Error fetching balances:', error);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/leaves/apply', formData);
      setShowApplyModal(false);
      fetchLeaves();
      setFormData({ leaveType: 'Earned', startDate: '', endDate: '', reason: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Error applying for leave');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this leave application?')) return;
    try {
      await axios.put(`/api/leaves/cancel/${id}`);
      fetchLeaves();
      fetchBalances();
    } catch (error) {
      alert('Error cancelling leave');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <FiFileText className="text-primary-500" /> Leave Management
          </h1>
          <p className="text-slate-500 mt-1">Manage your time-off requests and track balances.</p>
        </div>
        <button 
          onClick={() => setShowApplyModal(true)}
          className="btn-primary px-8 flex items-center gap-2"
        >
          <FiPlus /> Apply for Leave
        </button>
      </div>

      {/* Balance Grid */}
      {balances && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          <LeaveBalanceCard title="Earned" balance={balances.earned_leave} color="emerald" />
          <LeaveBalanceCard title="Sick" balance={balances.sick_leave} color="rose" />
          <LeaveBalanceCard title="Casual" balance={balances.casual_leave} color="amber" />
          <LeaveBalanceCard title="Comp Off" balance={balances.comp_off} color="sky" />
          {user.gender === 'Female' && <LeaveBalanceCard title="Maternity" balance={balances.maternity_leave} color="pink" />}
          <LeaveBalanceCard title="WFH Used" balance={balances.wfh_days} color="indigo" />
        </div>
      )}

      {/* Leave List */}
      <div className="glass rounded-3xl overflow-hidden shadow-xl border dark:border-white/10">
        <div className="p-6 border-b dark:border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Applications</h2>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Approved
            <div className="w-2 h-2 bg-amber-500 rounded-full ml-4"></div> Pending
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-white/5">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Leave Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Duration</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Total Days</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Reason</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-400 italic">
                    No leave applications found.
                  </td>
                </tr>
              ) : leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{leave.leaveType}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {format(new Date(leave.startDate), 'MMM dd, yyyy')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">{leave.totalDays} day(s)</td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-500 truncate max-w-[200px]">{leave.reason}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-4 py-1 rounded-full text-xs font-bold ${
                      leave.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-600' :
                      leave.status === 'PENDING' ? 'bg-amber-500/10 text-amber-600' :
                      leave.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-600' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {leave.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {(leave.status === 'PENDING' || leave.status === 'APPROVED') && (
                      <button 
                        onClick={() => handleCancel(leave.id)}
                        className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors"
                        title="Cancel Request"
                      >
                        <FiXCircle size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-white/20"
            >
              <div className="bg-primary-600 p-6 flex items-center justify-between text-white">
                <h2 className="text-xl font-bold">New Leave Application</h2>
                <button onClick={() => setShowApplyModal(false)} className="hover:rotate-90 transition-transform">
                  <FiPlus className="rotate-45" size={28} />
                </button>
              </div>

              <form onSubmit={handleApply} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Leave Type</label>
                    <select
                      className="w-full input-field"
                      value={formData.leaveType}
                      onChange={(e) => setFormData({...formData, leaveType: e.target.value})}
                      required
                    >
                      <option>Earned</option>
                      <option>Sick</option>
                      <option>Casual</option>
                      <option>Comp Off</option>
                      {user.gender === 'Female' && <option>Maternity</option>}
                      <option>WFH</option>
                      <option>Half Day</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Start Date</label>
                    <input
                      type="date"
                      className="w-full input-field"
                      value={formData.startDate}
                      onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">End Date</label>
                    <input
                      type="date"
                      className="w-full input-field"
                      value={formData.endDate}
                      onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Reason</label>
                  <textarea
                    className="w-full input-field min-h-[100px]"
                    placeholder="Enter reason for leave..."
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    required
                  ></textarea>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="flex-1 glass py-3 rounded-xl font-bold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 btn-primary py-3 flex items-center justify-center gap-2"
                  >
                    {loading ? 'Submitting...' : <><FiArrowRight /> Submit Request</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeavesPage;
