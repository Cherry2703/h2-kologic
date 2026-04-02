import React, { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCamera, FiClock, FiCheckCircle, FiAlertCircle, FiImage, FiZap } from 'react-icons/fi';
import { format, differenceInSeconds } from 'date-fns';

const AttendanceWidget = ({ user, isAdmin }) => {
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [cameraActive, setCameraActive] = useState(false);
  const [timer, setTimer] = useState("00:00:00");

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  useEffect(() => {
    let interval;
    if (attendance?.clockIn && !attendance?.clockOut) {
      interval = setInterval(() => {
        const diff = differenceInSeconds(new Date(), new Date(attendance.clockIn));
        const hours = Math.floor(diff / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
        const seconds = (diff % 60).toString().padStart(2, '0');
        setTimer(`${hours}:${minutes}:${seconds}`);
      }, 1000);
    } else if (attendance?.clockIn && attendance?.clockOut) {
      const diff = differenceInSeconds(new Date(attendance.clockOut), new Date(attendance.clockIn));
      const hours = Math.floor(diff / 3600).toString().padStart(2, '0');
      const minutes = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
      const seconds = (diff % 60).toString().padStart(2, '0');
      setTimer(`${hours}:${minutes}:${seconds}`);
    }
    return () => clearInterval(interval);
  }, [attendance]);

  const fetchTodayAttendance = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const { data } = await axios.get(`/api/attendance/stats?date=${today}`);
      const myRecord = data.find(rec => rec.userId === user.id);
      if (myRecord) setAttendance(myRecord);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImgSrc(imageSrc);
    setCameraActive(false);
  }, [webcamRef]);

  const dataURLtoFile = (dataurl, filename) => {
    let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }

  const handleAction = async (type) => {
    if (!imgSrc) {
      setMessage({ type: 'error', text: 'Capture image first.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const file = dataURLtoFile(imgSrc, 'attendance.jpg');
      const formData = new FormData();
      formData.append('image', file);

      const endpoint = type === 'in' ? '/api/attendance/clock-in' : '/api/attendance/clock-out';
      await axios.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setImgSrc(null);
      window.dispatchEvent(new Event('hrms-data-refresh'));
      setMessage({ type: 'success', text: `Clocked ${type === 'in' ? 'in' : 'out'}!` });
      fetchTodayAttendance();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error occurred.' });
    } finally {
      setLoading(false);
    }
  };

  if (isAdmin) return null;

  return (
    <div className="glass p-8 rounded-[40px] relative overflow-hidden h-full flex flex-col justify-between border border-white/20 shadow-2xl">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full -mr-16 -mt-16"></div>
      
      <div className="flex items-center justify-between mb-6">
         <div className="space-y-1">
            <h3 className="font-black text-slate-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-2">
              <FiZap className="text-amber-500 animate-pulse" /> Time Tracking
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{format(new Date(), 'EEEE, do MMMM')}</p>
         </div>
         {attendance?.clockIn && (
           <div className="px-4 py-2 bg-slate-900 dark:bg-white/10 rounded-2xl border border-white/5">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1 text-center">Duration</p>
              <p className="text-xl font-mono font-black text-white leading-none whitespace-nowrap">{timer}</p>
           </div>
         )}
      </div>

      <div className="grid grid-cols-1 gap-4 mb-6">
         <div className="relative aspect-video rounded-3xl overflow-hidden bg-slate-950/50 flex items-center justify-center group border border-white/10 shadow-inner">
            {cameraActive ? (
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover"
                videoConstraints={{ facingMode: "user" }}
              />
            ) : imgSrc ? (
              <img src={imgSrc} className="w-full h-full object-cover" alt="captured" />
            ) : attendance?.clockIn && !attendance?.clockOut ? (
              <div className="text-center space-y-2">
                <FiCamera className="mx-auto text-slate-500/20" size={48} />
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Awaiting Clock-out Capture</p>
              </div>
            ) : attendance?.clockIn && attendance?.clockOut ? (
              <div className="grid grid-cols-2 h-full w-full gap-1">
                <div className="relative">
                  <img src={attendance.clockInImage.startsWith('http') ? attendance.clockInImage : attendance.clockInImage.replace('uploads/', '/api/uploads/')} className="w-full h-full object-cover" alt="in" />
                  <div className="absolute top-2 left-2 px-2 py-1 bg-emerald-500/80 rounded-lg text-[8px] font-black text-white uppercase tracking-widest">IN</div>
                </div>
                <div className="relative">
                  <img src={attendance.clockOutImage.startsWith('http') ? attendance.clockOutImage : attendance.clockOutImage.replace('uploads/', '/api/uploads/')} className="w-full h-full object-cover" alt="out" />
                  <div className="absolute top-2 left-2 px-2 py-1 bg-rose-500/80 rounded-lg text-[8px] font-black text-white uppercase tracking-widest">OUT</div>
                </div>
              </div>
            ) : (
              <div 
                onClick={() => {
                  if (!attendance?.clockOut) {
                    setImgSrc("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=300&fit=crop");
                    setCameraActive(false);
                  }
                }}
                className="text-center space-y-2 cursor-pointer w-full h-full flex flex-col items-center justify-center hover:bg-slate-900/40 transition-colors"
              >
                <FiCamera className="mx-auto text-slate-500/20" size={48} />
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Camera Inactive</p>
                <p className="text-[8px] text-slate-600 uppercase tracking-widest opacity-60 mt-2">Click to simulate capture (Dev Mode)</p>
              </div>
            )}
            
            {loading && (
              <div className="absolute inset-0 bg-primary-600/40 backdrop-blur-sm flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
         </div>

         {/* Display Timestamps side-by-side if clocked in */}
         {attendance?.clockIn && (
           <div className="flex gap-4">
              <div className="flex-1 p-4 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 text-center">
                 <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Started At</p>
                 <p className="font-mono font-black text-slate-900 dark:text-white">{format(new Date(attendance.clockIn), 'hh:mm a')}</p>
              </div>
              {attendance?.clockOut && (
                <div className="flex-1 p-4 rounded-3xl bg-rose-500/5 border border-rose-500/10 text-center">
                   <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mb-1">Ended At</p>
                   <p className="font-mono font-black text-slate-900 dark:text-white">{format(new Date(attendance.clockOut), 'hh:mm a')}</p>
                </div>
              )}
           </div>
         )}
      </div>

      <div className="space-y-4">
        {(!cameraActive && !imgSrc && !attendance?.clockOut) && (
          <button 
            onClick={() => setCameraActive(true)} 
            className="w-full py-5 bg-primary-600 text-white rounded-[32px] font-black tracking-[0.2em] uppercase text-xs shadow-2xl shadow-primary-500/40 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {attendance?.clockIn ? 'Stop Session (Clock Out)' : 'Start Session (Clock In)'}
          </button>
        )}

        {attendance?.clockIn && attendance?.clockOut && (
           <div className="w-full py-5 bg-emerald-500/10 text-emerald-600 rounded-[32px] font-black tracking-[0.2em] uppercase text-xs border border-emerald-500/20 flex items-center justify-center gap-2">
             <FiCheckCircle /> Shift Completed Successfully
           </div>
        )}

        {cameraActive && (
          <button 
            onClick={capture} 
            className="w-full py-5 bg-emerald-500 text-white rounded-[32px] font-black tracking-[0.2em] uppercase text-xs shadow-2xl shadow-emerald-500/40 active:scale-95 transition-all"
          >
            Capture Identity Proof
          </button>
        )}

        {imgSrc && !loading && (
          <div className="flex gap-4">
            <button onClick={() => setImgSrc(null)} className="flex-1 py-5 glass border-rose-500/10 text-rose-500 rounded-[32px] font-black text-xs uppercase tracking-widest">Retake</button>
            <button 
              onClick={() => handleAction(attendance?.clockIn ? 'out' : 'in')} 
              className="flex-1 py-5 bg-slate-900 text-white rounded-[32px] font-black uppercase text-xs tracking-[0.2em] shadow-2xl active:scale-95 transition-all"
            >
              Verify & Sync
            </button>
          </div>
        )}

        {message.text && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`text-center text-[9px] font-black uppercase tracking-[0.2em] ${message.type === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
            {message.text}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AttendanceWidget;
