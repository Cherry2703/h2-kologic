import React from 'react';
import { motion } from 'framer-motion';
import { FiInfo, FiMapPin, FiMail, FiPhone, FiGlobe, FiTarget, FiHeart } from 'react-icons/fi';

const InfoCard = ({ icon, title, text, color }) => (
  <div className={`glass p-8 rounded-3xl border-l-4 border-l-${color}-500 hover:shadow-xl hover:shadow-${color}-500/5 transition-all`}>
    <div className={`p-4 bg-${color}-500/10 text-${color}-600 rounded-2xl w-fit mb-6 shadow-sm`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 uppercase tracking-wide">{title}</h3>
    <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">{text}</p>
  </div>
);

const CompanyInfoPage = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-12 px-4 glass rounded-[40px] relative overflow-hidden bg-primary-600 dark:bg-slate-900 text-white shadow-2xl">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <motion.div 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }}
          className="relative z-10"
        >
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-8 backdrop-blur-xl border border-white/20">
            <FiInfo size={40} />
          </div>
          <h1 className="text-6xl font-black tracking-tight mb-4 uppercase italic">Antigravity<span className="text-primary-300">Solutions</span></h1>
          <p className="text-xl font-medium text-slate-300 max-w-2xl mx-auto">
            Defying logic, defining future. We build ecosystem that empowers people to reach beyond their limits.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
        <InfoCard 
          icon={<FiTarget size={28} />} 
          title="Our Mission" 
          text="To provide seamless, enterprise-grade HR solutions that automate mundane tasks and focus on human potential." 
          color="primary"
        />
        <InfoCard 
          icon={<FiHeart size={28} />} 
          title="Our Values" 
          text="Integrity, Innovation, and Inclusivity are the pillars of Antigravity Solutions. We value our people above all." 
          color="rose"
        />
        <InfoCard 
          icon={<FiGlobe size={28} />} 
          title="Presence" 
          text="Headquartered in Hyderabad, India, with remote-first teams operating across 12 countries globally." 
          color="emerald"
        />
      </div>

      {/* Contact Section */}
      <div className="glass p-12 rounded-[50px] bg-slate-900 dark:bg-white/5 text-white flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl">
        <div className="space-y-8 flex-1">
          <h2 className="text-4xl font-extrabold flex items-center gap-4">
             Get in Touch 
             <div className="h-1 flex-1 bg-gradient-to-r from-primary-500 to-transparent rounded-full ml-4 opacity-50"></div>
          </h2>
          <div className="space-y-6">
            <div className="flex items-center gap-4 group cursor-default">
              <div className="p-3 bg-white/10 rounded-xl group-hover:bg-primary-500 transition-colors">
                <FiMapPin size={24} />
              </div>
              <p className="text-lg font-bold text-slate-300">HITECH City, Hyderabad, Telangana, India - 500081</p>
            </div>
            <div className="flex items-center gap-4 group cursor-pointer hover:text-primary-400 transition-colors">
              <div className="p-3 bg-white/10 rounded-xl group-hover:bg-primary-500 transition-colors">
                <FiMail size={24} />
              </div>
              <p className="text-lg font-bold">connect@antigravity.com</p>
            </div>
            <div className="flex items-center gap-4 group cursor-default">
              <div className="p-3 bg-white/10 rounded-xl group-hover:bg-primary-500 transition-colors">
                <FiPhone size={24} />
              </div>
              <p className="text-lg font-bold text-slate-300">+91 040 2345 6789</p>
            </div>
          </div>
        </div>
        <div className="w-full md:w-1/3 aspect-square bg-white/5 rounded-[40px] border border-white/10 flex items-center justify-center p-8 text-center rotate-3 hover:rotate-0 transition-transform">
           <div className="space-y-4">
              <FiGlobe size={80} className="mx-auto text-primary-500 animate-pulse" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-500">Official HR Portal v2.0.4</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyInfoPage;
