import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // Static guard for rapid-fire clicks
    
    setError('');
    setLoading(true);
    
    try {
      const res = await login(email, password);
      // Wait a fraction to prevent UI flicker
      setTimeout(() => {
        if (res && !res.success) {
          setError(res.message);
          setLoading(false);
        }
      }, 500);
    } catch (err) {
      setError('An unexpected error occurred. Please contact system admin.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-3xl -mr-64 -mt-64 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-600/10 rounded-full blur-3xl -ml-48 -mb-48"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg glass p-12 rounded-[48px] shadow-2xl border border-white/10 relative z-10"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl shadow-primary-500/20">
            <FiShield size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-2">System.<span className="text-primary-500">Secure</span>()</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">HRMS Centralized Authentication Gateway</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-500/10 border border-rose-500/20 text-rose-500 px-6 py-4 rounded-2xl mb-8 text-xs font-black uppercase tracking-widest text-center"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Identity Hash (Email)</label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-slate-500 group-focus-within:text-primary-500 transition-colors">
                <FiMail size={20} />
              </span>
              <input
                type="email"
                required
                className="w-full bg-white/5 border border-white/10 rounded-[28px] py-5 pl-14 pr-6 text-white focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-bold placeholder:text-slate-600"
                placeholder="Ex: ops_commander@hrms.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Security Key (Password)</label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-slate-500 group-focus-within:text-primary-500 transition-colors">
                <FiLock size={20} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full bg-white/5 border border-white/10 rounded-[28px] py-5 pl-14 pr-14 text-white focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-bold placeholder:text-slate-600"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-primary-600 text-white rounded-[32px] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-primary-500/40 hover:bg-primary-500 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed group flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Initializing Session...
              </>
            ) : (
              'Verify Identity & Login'
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-white/50 text-sm">
          <p>© 2026 HRMS Solutions. All rights reserved.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
