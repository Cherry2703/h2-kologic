import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  FiUsers, FiCheckCircle, FiXCircle, FiClock, 
  FiMail, FiPhone, FiInfo, FiArrowRight 
} from 'react-icons/fi';
import { format } from 'date-fns';

const TeamPage = () => {
  const { user } = useAuth();
  const [team, setTeam] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [regularizations, setRegularizations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamData();
  }, []);

  const fetchTeamData = async () => {
    try {
      const [usersRes, attendRes, leaveRes, regRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/attendance/stats'),
        axios.get('/api/leaves'),
        axios.get('/api/regularization')
      ]);

      // Filter for subordinates
      const subordinates = usersRes.data.filter(u => u.reportsToId === user.id);
      setTeam(subordinates);
      setAttendance(attendRes.data);
      setLeaves(leaveRes.data.filter(l => subordinates.some(s => s.id === l.userId)));
      setRegularizations(regRes.data.filter(r => subordinates.some(s => s.id === r.userId)));
    } catch (error) {
      console.error('Error fetching team data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveAction = async (id, status) => {
    try {
      await axios.put(`/api/leaves/status/${id}`, { status });
      fetchTeamData();
    } catch (error) {
      alert('Error updating leave status');
    }
  };

  const handleRegAction = async (id, status) => {
    try {
      await axios.put(`/api/regularization/status/${id}`, { status });
      fetchTeamData();
    } catch (error) {
      alert('Error updating regularization status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <FiUsers className="text-primary-500" /> My Team
        </h1>
        <p className="text-slate-500 mt-1">Manage your direct reports, approvals, and daily attendance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Approvals Section */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FiCheckCircle className="text-amber-500" /> Pending Approvals
          </h2>
          
          <div className="space-y-4">
            {/* Leaves */}
            {leaves.filter(l => l.status === 'PENDING').map(leave => (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={leave.id} className="glass p-5 rounded-2xl border-l-4 border-l-amber-500">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{leave.User?.firstName} {leave.User?.lastName}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Leave Request ({leave.leaveType})</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary-600 font-serif">{leave.totalDays} Day(s)</p>
                    <p className="text-[10px] text-slate-400">{format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd')}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-white/5 p-3 rounded-xl italic">
                  "{leave.reason}"
                </p>
                <div className="flex gap-2">
                  <button onClick={() => handleLeaveAction(leave.id, 'APPROVED')} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs transition-all">Approve</button>
                  <button onClick={() => handleLeaveAction(leave.id, 'REJECTED')} className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 rounded-xl text-xs transition-all">Reject</button>
                </div>
              </motion.div>
            ))}

            {/* Regularizations */}
            {regularizations.filter(r => r.status === 'PENDING').map(reg => (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={reg.id} className="glass p-5 rounded-2xl border-l-4 border-l-indigo-500">
                 <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{reg.User?.firstName} {reg.User?.lastName}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Attendance Correction</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary-600 font-serif">{format(new Date(reg.date), 'MMM dd')}</p>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl mb-4 space-y-2">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    <span>Requested In: {format(new Date(reg.requestedClockIn), 'hh:mm a')}</span>
                    <span>Out: {format(new Date(reg.requestedClockOut), 'hh:mm a')}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 italic">"{reg.reason}"</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleRegAction(reg.id, 'APPROVED')} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs transition-all">Approve</button>
                  <button onClick={() => handleRegAction(reg.id, 'REJECTED')} className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 rounded-xl text-xs transition-all">Reject</button>
                </div>
              </motion.div>
            ))}

            {leaves.filter(l => l.status === 'PENDING').length === 0 && regularizations.filter(r => r.status === 'PENDING').length === 0 && (
              <div className="text-center py-12 glass rounded-3xl opacity-60">
                 <FiCheckCircle size={48} className="mx-auto text-emerald-500 mb-4 opacity-20" />
                 <p className="text-slate-400 font-medium">All caught up! No pending approvals.</p>
              </div>
            )}
          </div>
        </div>

        {/* Team Members List */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FiUsers className="text-primary-500" /> Team List & Attendance
          </h2>
          
          <div className="space-y-4">
             {team.map(member => {
               const record = attendance.find(a => a.userId === member.id && a.date === format(new Date(), 'yyyy-MM-dd'));
               return (
                <div key={member.id} className="glass p-5 rounded-3xl flex items-center gap-4 hover:border-primary-500/20 transition-all group">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl uppercase shadow-lg shadow-primary-500/20">
                    {member.firstName[0]}{member.lastName[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-900 dark:text-white">{member.firstName} {member.lastName}</p>
                    <p className="text-xs text-slate-500 font-medium">{member.designation} • {member.employeeId}</p>
                    <div className="mt-2 flex items-center gap-3">
                       <span className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                         record ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'
                       }`}>
                         {record ? 'Present' : 'Absent'}
                       </span>
                       {record && (
                         <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-widest">
                           <FiClock /> In: {format(new Date(record.clockIn), 'hh:mm a')}
                         </span>
                       )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button className="p-2 glass rounded-lg hover:text-primary-600 transition-colors" title="Contact Email"><FiMail /></button>
                    <button className="p-2 glass rounded-lg hover:text-primary-600 transition-colors" title="View Profile"><FiArrowRight /></button>
                  </div>
                </div>
               );
             })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamPage;
