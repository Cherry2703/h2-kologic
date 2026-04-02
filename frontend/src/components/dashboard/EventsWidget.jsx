import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, parseISO } from 'date-fns';
import { 
  FiCalendar, FiFlag, FiActivity, FiArrowRight, 
  FiGift, FiAward, FiUmbrella, FiUser 
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const EventItem = ({ item }) => {
  const getIcon = () => {
    switch (item.type) {
      case 'Birthday': return <FiGift size={20} className="text-pink-500" />;
      case 'Anniversary': return <FiAward size={20} className="text-amber-500" />;
      case 'Leave': return <FiUmbrella size={20} className="text-emerald-500" />;
      case 'Holiday': return <FiFlag size={20} className="text-rose-500" />;
      default: return <FiCalendar size={20} className="text-primary-500" />;
    }
  };

  const getBg = () => {
    switch (item.type) {
      case 'Birthday': return 'bg-pink-500/10';
      case 'Anniversary': return 'bg-amber-500/10';
      case 'Leave': return 'bg-emerald-500/10';
      case 'Holiday': return 'bg-rose-500/10';
      default: return 'bg-primary-500/10';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-4 p-4 rounded-3xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 group hover:shadow-xl hover:shadow-primary-500/5 transition-all"
    >
      <div className={`p-4 rounded-2xl ${getBg()} group-hover:scale-110 transition-transform`}>
         {getIcon()}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors uppercase italic tracking-tighter text-sm">
          {item.title}
        </h4>
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mt-1">
          {format(parseISO(item.date), 'EEEE, MMMM do')}
          {item.type === 'Leave' && ` • Until ${format(parseISO(item.endDate), 'MMM do')}`}
        </p>
      </div>
      <div className="flex -space-x-2">
         {item.user?.photo ? (
           <img src={item.user.photo} alt="" className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800 object-cover" />
         ) : item.user && (
           <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center border-2 border-white dark:border-slate-800">
             <FiUser size={12} className="text-slate-500" />
           </div>
         )}
      </div>
    </motion.div>
  );
};

const EventsWidget = () => {
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
    window.addEventListener('hrms-data-refresh', fetchEvents);
    return () => window.removeEventListener('hrms-data-refresh', fetchEvents);
  }, []);

  const fetchEvents = async () => {
    try {
      const { data } = await axios.get('/api/misc/upcoming-events');
      setUpcoming(data);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass p-8 rounded-[40px] h-full flex flex-col justify-between shadow-2xl relative overflow-hidden group/container">
      {/* Decorative Blur */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover/container:bg-primary-500/10 transition-colors"></div>

      <div>
        <div className="flex items-center justify-between mb-8">
           <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Organization Outlook</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Next 15 Business Days</p>
           </div>
           <div className="p-3 bg-primary-500/10 text-primary-600 rounded-2xl shadow-inner border border-primary-500/10">
             <FiCalendar size={20} />
           </div>
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
           {loading ? (
             [1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 dark:bg-white/5 rounded-3xl animate-pulse"></div>)
           ) : upcoming.length === 0 ? (
             <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 px-4"
             >
                <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-slate-200 dark:border-white/10">
                  <FiActivity className="text-slate-300" size={24} />
                </div>
                <p className="text-slate-400 italic text-sm font-medium leading-relaxed">No birthdays, anniversaries, or leaves detected in the immediate horizon.</p>
             </motion.div>
           ) : (
             <AnimatePresence>
               {upcoming.map((item, idx) => (
                 <EventItem key={idx} item={item} />
               ))}
             </AnimatePresence>
           )}
        </div>
      </div>

      <div className="mt-8 pt-8 border-t border-slate-100 dark:border-white/10">
         <button className="w-full text-center text-xs font-black uppercase tracking-widest text-primary-600 hover:text-primary-700 transition-all flex items-center justify-center gap-2 group/btn">
            Analyze Full Culture Roadmap <FiArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
         </button>
      </div>
    </div>
  );
};

export default EventsWidget;
