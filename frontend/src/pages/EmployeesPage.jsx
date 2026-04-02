import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUsers, FiPlus, FiSearch, FiEdit2, FiTrash2, 
  FiFilter, FiDownload, FiUserPlus, FiArrowRight 
} from 'react-icons/fi';
import { format } from 'date-fns';

const EmployeesPage = () => {
  const { user, isHR, isAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    employeeId: '',
    firstName: '',
    lastName: '',
    email: '',
    password: 'password123',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    designation: '',
    department: '',
    employmentType: 'Full-time',
    dateOfJoining: format(new Date(), 'yyyy-MM-dd'),
    role: 'Employee',
    reportsToId: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data } = await axios.get('/api/users');
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/users', newEmployee);
      setShowAddModal(false);
      fetchEmployees();
      // Reset form
      setNewEmployee({
        employeeId: '', firstName: '', lastName: '', email: '', 
        password: 'password123', phone: '', dateOfBirth: '', 
        gender: 'Male', designation: '', department: '', 
        employmentType: 'Full-time', dateOfJoining: format(new Date(), 'yyyy-MM-dd'), 
        role: 'Employee', reportsToId: ''
      });
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding employee');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await axios.delete(`/api/users/${id}`);
      fetchEmployees();
    } catch (error) {
      alert('Error deleting employee');
    }
  };

  const filteredEmployees = employees.filter(emp => 
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <FiUsers className="text-primary-500" /> Employee Directory
          </h1>
          <p className="text-slate-500 mt-1">Directory of all employees within organization.</p>
        </div>
        {(isHR || isAdmin) && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn-primary px-8 flex items-center gap-2"
          >
            <FiUserPlus /> Add New Employee
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <FiSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, ID, or email..."
            className="w-full glass py-4 pl-14 pr-6 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button className="glass p-4 rounded-2xl text-slate-600 hover:text-primary-600 transition-colors flex items-center gap-2 font-bold text-sm">
            <FiFilter /> Filter
          </button>
          <button className="glass p-4 rounded-2xl text-slate-600 hover:text-primary-600 transition-colors flex items-center gap-2 font-bold text-sm">
            <FiDownload /> Export
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass rounded-3xl overflow-hidden shadow-xl border dark:border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-white/5">
              <tr>
                <th className="px-8 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Employee</th>
                <th className="px-8 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Contact</th>
                <th className="px-8 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Department</th>
                <th className="px-8 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Designation</th>
                <th className="px-8 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center">
                    <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : filteredEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                         {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{emp.firstName} {emp.lastName}</p>
                        <p className="text-xs text-primary-600 font-bold uppercase tracking-widest">{emp.employeeId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{emp.email}</p>
                    <p className="text-xs text-slate-500">{emp.phone}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-4 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400">
                      {emp.department}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{emp.designation}</p>
                    <p className="text-xs text-slate-500">{emp.employmentType}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-3 glass rounded-xl text-primary-600 hover:bg-primary-500 hover:text-white transition-all"><FiEdit2 size={16} /></button>
                      <button onClick={() => handleDelete(emp.id)} className="p-3 glass rounded-xl text-rose-500 hover:bg-rose-500 hover:text-white transition-all"><FiTrash2 size={16} /></button>
                      <button className="p-3 glass rounded-xl text-slate-600 hover:bg-slate-800 hover:text-white transition-all"><FiArrowRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-white/20 my-8">
               <div className="bg-primary-600 p-8 flex items-center justify-between text-white">
                 <h2 className="text-2xl font-bold flex items-center gap-3">
                   <FiUserPlus /> Register New Employee
                 </h2>
                 <button onClick={() => setShowAddModal(false)} className="hover:rotate-90 transition-transform">
                   <FiPlus size={32} className="rotate-45" />
                 </button>
               </div>

               <form onSubmit={handleAddEmployee} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                  {/* Basic Info */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] border-b pb-2 cursor-default">Primary Identity</h3>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-1.5 flex-1">
                         <label className="text-xs font-bold text-slate-500 px-1">First Name</label>
                         <input type="text" className="w-full input-field" value={newEmployee.firstName} onChange={e => setNewEmployee({...newEmployee, firstName: e.target.value})} required />
                       </div>
                       <div className="space-y-1.5 flex-1">
                         <label className="text-xs font-bold text-slate-500 px-1">Last Name</label>
                         <input type="text" className="w-full input-field" value={newEmployee.lastName} onChange={e => setNewEmployee({...newEmployee, lastName: e.target.value})} required />
                       </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 px-1">Email (Official)</label>
                      <input type="email" className="w-full input-field" value={newEmployee.email} onChange={e => setNewEmployee({...newEmployee, email: e.target.value})} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 px-1">Initial Password</label>
                      <input type="text" className="w-full input-field bg-slate-50" value={newEmployee.password} onChange={e => setNewEmployee({...newEmployee, password: e.target.value})} />
                    </div>
                  </div>

                  {/* Organization Info */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] border-b pb-2 cursor-default">Organization & Role</h3>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 px-1">Employee ID</label>
                      <input type="text" className="w-full input-field" value={newEmployee.employeeId} onChange={e => setNewEmployee({...newEmployee, employeeId: e.target.value})} required placeholder="e.g. EMP102" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 px-1">Department</label>
                        <select className="w-full input-field" value={newEmployee.department} onChange={e => setNewEmployee({...newEmployee, department: e.target.value})} required>
                           <option value="">Select Department</option>
                           <option>Engineering</option>
                           <option>HR</option>
                           <option>IT</option>
                           <option>Sales</option>
                           <option>Marketing</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 px-1">Role</label>
                        <select className="w-full input-field" value={newEmployee.role} onChange={e => setNewEmployee({...newEmployee, role: e.target.value})} required>
                           <option>Employee</option>
                           <option>Manager</option>
                           <option>HR</option>
                           <option>Admin</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 px-1">Designation</label>
                      <input type="text" className="w-full input-field" value={newEmployee.designation} onChange={e => setNewEmployee({...newEmployee, designation: e.target.value})} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 px-1">Reporting Manager</label>
                      <select className="w-full input-field" value={newEmployee.reportsToId} onChange={e => setNewEmployee({...newEmployee, reportsToId: e.target.value})}>
                         <option value="">No Manager (Top Level)</option>
                         {employees.filter(emp => emp.role === 'Manager' || emp.role === 'HR' || emp.role === 'Admin').map(mgr => (
                           <option key={mgr.id} value={mgr.id}>{mgr.firstName} {mgr.lastName} ({mgr.role})</option>
                         ))}
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-6 border-t flex gap-4">
                     <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 glass py-4 rounded-2xl font-bold text-slate-500">Discard</button>
                     <button type="submit" className="flex-1 btn-primary py-4 rounded-2xl shadow-xl shadow-primary-500/30 flex items-center justify-center gap-3">
                       <FiUserPlus size={20} /> Confirm Registration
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

export default EmployeesPage;
