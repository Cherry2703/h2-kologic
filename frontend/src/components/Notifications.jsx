import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Initial fetch
    fetchNotifications();

    // Socket.io setup
    const socket = io(window.location.origin.replace('5173', '5000')); // Correctly targeting backend port
    
    socket.emit('join', user.id);

    socket.on('notification', (data) => {
      setNotifications(prev => [data, ...prev]);
      setUnreadCount(prev => prev + 1);
      // Optional: Browser notification
      if (Notification.permission === "granted") {
        new Notification(data.title || "New HRMS Notification", { body: data.message });
      }
    });

    return () => socket.disconnect();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const { data } = await axios.get('/api/misc/notifications');
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/misc/notifications/${id}`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-400 transition-colors relative"
      >
        <FiBell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-3 w-80 sm:w-96 glass rounded-2xl shadow-2xl overflow-hidden border dark:border-white/10"
          >
            <div className="p-4 border-b dark:border-white/10 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
              >
                <FiX />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-400 italic text-sm">
                  No notifications yet.
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    onClick={() => !n.isRead && markAsRead(n.id)}
                    className={`p-4 border-b dark:border-white/5 flex gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${!n.isRead ? 'bg-primary-500/5' : ''}`}
                  >
                    <div className={`mt-1 p-2 rounded-full h-fit ${!n.isRead ? 'bg-primary-500/20 text-primary-600' : 'bg-slate-100 text-slate-400'}`}>
                      {n.type === 'Approval' ? <FiCheckCircle size={14} /> : <FiInfo size={14} />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold text-slate-900 dark:text-white ${!n.isRead ? '' : 'opacity-60'}`}>
                        {n.title || 'System Notification'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {n.message}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium">
                        {new Date(n.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-3 bg-slate-50 dark:bg-white/5 text-center">
               <button className="text-xs font-bold text-primary-600 hover:underline">View All Notifications</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Notifications;
