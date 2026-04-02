import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUsers, FiCheckCircle, FiXCircle, FiClock, FiCamera, FiAlertCircle, FiActivity } from 'react-icons/fi';

const TeamWidget = ({ user }) => {
  const [team, setTeam] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamData();
    window.addEventListener('hrms-data-refresh', fetchTeamData);
    return () => window.removeEventListener('hrms-data-refresh', fetchTeamData);
  }, []);

  const fetchTeamData = async () => {
    try {
      const [usersRes, attendRes, leaveRes, regRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get(`/api/attendance/stats?date=${format(new Date(), 'yyyy-MM-dd')}`),
        axios.get('/api/leaves'),
        axios.get('/api/regularization')
      ]);

      const subordinates = usersRes.data.filter(u => u.reportsToId === user.id);
      setTeam(subordinates);
      setAttendance(attendRes.data);
      
      const pendingLeaves = leaveRes.data.filter(l => subordinates.some(s => s.id === l.userId) && l.status === 'PENDING');
      
      const pendingRegs = regRes.data.filter(r => subordinates.some(s => s.id === r.userId) && r.status === 'PENDING').map(r => {
        // Find user in subordinates if not populated
        const regUser = subordinates.find(s => s.id === r.userId);
        return { ...r, User: r.User || regUser };
      });
      
      setRequests([...pendingLeaves.map(l => ({...l, type: 'Leave'})), ...pendingRegs.map(r => ({...r, type: 'Regularization'}))]);
    } catch (error) {
      console.error('Error fetching team data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, type, status) => {
    try {
      const endpoint = type === 'Leave' ? `/api/leaves/status/${id}` : `/api/regularization/status/${id}`;
      await axios.put(endpoint, { status });
      fetchTeamData();
    } catch (error) {
      alert('Error updating status');
    }
  };

  return (
    <div className="glass p-6 sm:p-10 rounded-[48px] h-full flex flex-col gap-10 shadow-2xl relative overflow-hidden border border-white/20">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
      
      <div className="flex items-center justify-between relative z-10 shrink-0">
         <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Direct Team Oversight</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Movement Ledger & Pending Actions</p>
         </div>
         <div className="w-16 h-16 bg-primary-600 text-white rounded-[24px] flex items-center justify-center shadow-2xl shadow-primary-500/40">
           <FiUsers size={28} />
         </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 flex-1 overflow-hidden">
        {/* Attendance Feed */}
        <div className="flex flex-col h-full min-h-0">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 dark:border-white/10 pb-4 flex items-center justify-between">
              Shift Pulse Status
              <span className="text-primary-600 bg-primary-500/10 px-3 py-1 rounded-full">{team.length} Active Node(s)</span>
           </h4>
           <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {team.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30 text-center py-10">
                   <FiActivity size={48} className="mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">No direct reports detected <br/> in organizational node</p>
                </div>
              ) : team.map(member => {
                const record = attendance.find(a => a.userId === member.id);
                return (
                  <div key={member.id} className="p-5 rounded-[32px] bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 flex flex-col sm:flex-row items-center gap-6 group transition-all hover:bg-slate-50 dark:hover:bg-white/[0.07] hover:border-primary-500/30">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-16 h-16 rounded-[22px] bg-gradient-to-br from-slate-200 to-slate-300 dark:from-white/10 dark:to-white/5 flex items-center justify-center relative overflow-hidden shadow-inner shrink-0">
                           {record?.clockInImage ? (
                             <img src={record.clockInImage.startsWith('http') ? record.clockInImage : record.clockInImage.replace('uploads/', '/api/uploads/')} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="in" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center text-xl font-black text-slate-400 bg-slate-100 dark:bg-white/5">
                                {member.firstName[0]}{member.lastName[0]}
                             </div>
                           )}
                           {record && (
                             <div className={`absolute bottom-1 right-1 w-3.5 h-3.5 ${record.clockOut ? 'bg-amber-500' : 'bg-emerald-500'} border-2 border-white dark:border-slate-800 rounded-full shadow-lg`}></div>
                           )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-slate-900 dark:text-white truncate uppercase italic">{member.firstName} {member.lastName}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 truncate">{member.designation || 'Specialist'}</p>
                        </div>
                    </div>

                    <div className="flex gap-3 w-full sm:w-auto ml-auto">
                        {record ? (
                           <>
                             <div className="flex flex-col items-center p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 min-w-[70px]">
                                <span className="text-[8px] font-black text-emerald-600 tracking-widest uppercase mb-1">IN</span>
                                <span className="text-[11px] font-mono font-black text-slate-700 dark:text-white">{format(new Date(record.clockIn), 'HH:mm')}</span>
                             </div>
                             {record.clockOut ? (
                               <div className="flex flex-col items-center p-3 rounded-2xl bg-amber-500/5 border border-amber-500/10 min-w-[70px] relative overflow-hidden group/out">
                                  <span className="text-[8px] font-black text-amber-600 tracking-widest uppercase mb-1">OUT</span>
                                  <span className="text-[11px] font-mono font-black text-slate-700 dark:text-white">{format(new Date(record.clockOut), 'HH:mm')}</span>
                                  {record.clockOutImage && (
                                     <div className="absolute inset-0 opacity-0 group-hover/out:opacity-100 transition-opacity bg-white dark:bg-slate-900 border border-amber-500/20">
                                        <img src={record.clockOutImage.startsWith('http') ? record.clockOutImage : record.clockOutImage.replace('uploads/', '/api/uploads/')} className="w-full h-full object-cover" alt="out" />
                                     </div>
                                  )}
                               </div>
                             ) : (
                               <div className="flex items-center justify-center p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 min-w-[70px]">
                                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                               </div>
                             )}
                           </>
                        ) : (
                           <div className="flex-1 sm:w-40 py-3 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex items-center justify-center gap-2">
                             <FiAlertCircle className="text-rose-500" size={14} />
                             <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Off Grid</span>
                           </div>
                        )}
                    </div>
                  </div>
                );
              })}
           </div>
        </div>

        {/* Requests Feed */}
        <div className="flex flex-col h-full min-h-0 mt-10 xl:mt-0">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 dark:border-white/10 pb-4 flex items-center justify-between">
              Protocol Approvals
              <span className="text-amber-600 bg-amber-500/10 px-3 py-1 rounded-full">{requests.length} Backlog</span>
           </h4>
           <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {requests.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-30 py-10">
                   <FiCheckCircle size={48} className="mb-4 text-emerald-500" />
                   <p className="text-[10px] font-black uppercase tracking-[0.2em]">Synchronization Clean</p>
                   <p className="text-[9px] font-bold text-slate-500 mt-2">All team packets processed</p>
                </div>
              ) : requests.map(req => (
                <div key={req.id} className="p-6 rounded-[32px] bg-amber-500/5 border border-amber-500/10 space-y-4 hover:border-amber-500/30 transition-all">
                   <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                           <span className={`w-2 h-2 rounded-full ${req.type === 'Leave' ? 'bg-rose-500' : 'bg-indigo-500'}`}></span>
                           <p className="text-[9px] font-black text-amber-600 uppercase tracking-[0.2em] italic">{req.type} PETITION</p>
                        </div>
                        <p className="text-sm font-black text-slate-900 dark:text-white mt-2 uppercase">{req.User?.firstName} {req.User?.lastName}</p>
                      </div>
                      <div className="text-right">
                        <div className="px-3 py-1 bg-white/50 dark:bg-white/5 rounded-full border border-amber-500/10">
                           <p className="text-[10px] font-black text-slate-700 dark:text-slate-300">
                             {req.type === 'Leave' ? `${req.totalDays} Day(s)` : format(new Date(req.date), 'MMM dd')}
                           </p>
                        </div>
                      </div>
                   </div>
                   <div className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl italic border border-white/10 relative overflow-hidden">
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed font-bold">"{req.reason}"</p>
                   </div>
                   <div className="flex gap-3 pt-2">
                     <button onClick={() => handleAction(req.id, req.type, 'APPROVED')} className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 active:scale-95 transition-all">Grant</button>
                     <button onClick={() => handleAction(req.id, req.type, 'REJECTED')} className="flex-1 py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-500/20 active:scale-95 transition-all">Deny</button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      <div className="pt-6 shrink-0">
          <button className="w-full py-5 text-[10px] font-black uppercase text-primary-600 bg-primary-500/10 rounded-[32px] hover:bg-primary-500 hover:text-white active:scale-95 transition-all shadow-xl shadow-primary-500/5 group border border-primary-500/20">
             Operational Insights Directory <span className="opacity-0 group-hover:opacity-100 transition-opacity ml-2">→</span>
          </button>
      </div>
    </div>
  );
};

export default TeamWidget;
